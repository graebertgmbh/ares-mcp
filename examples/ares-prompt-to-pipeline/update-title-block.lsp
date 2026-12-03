;;; update-title-block.lsp
;;; Sets REVISION, DATE and APPROVED on every TITLEBLOCK reference in the open drawing.
;;;
;;; README
;;;   Load once per ARES session (APPLOAD, or add the file to the startup suite), then per drawing:
;;;     (tb-update "D" "2026-12-04" "R. Smith" nil nil)   ; apply
;;;     (tb-update "D" "2026-12-04" "R. Smith" T   nil)   ; dry run: only reports what would change
;;;   Or type TBUPDATE and answer the prompts (asks for dry run too).
;;;   Parameters: rev (1-2 letters), date (YYYY-MM-DD), approver (not empty),
;;;     dryrun (T/nil), logfile (path, or nil for tb-log.csv next to the drawing).
;;;   Returns a list of (handle layout status detail), one per TITLEBLOCK reference.
;;;   Log: one CSV row per reference: time,drawing,layout,handle,mode,status,detail.
;;;   Status: done | would change | skipped (already up to date, no title block) | failed (reason).
;;;   Safe by default: changes only the three attributes, never saves, changes no system variables,
;;;   uses no (command) calls. Running twice with the same values changes nothing the second time.
;;;   Limits: block and tag names are fixed below (edit *tb-block* / *tb-map* for other title blocks);
;;;     attributes inside nested blocks or xrefs are not reached; saving is left to the user.
;;;   Smoke test: see pipeline-spec.md (start state and expected result of the test drawing).

(setq *tb-block* "TITLEBLOCK")
;; tag . parameter position (0 = rev, 1 = date, 2 = approver)
(setq *tb-map* '(("REVISION" . 0) ("DATE" . 1) ("APPROVED" . 2)))

(defun tb:valid-date (s / m d)
  (and (= (type s) 'STR) (= (strlen s) 10) (wcmatch s "####-##-##")
       (setq m (atoi (substr s 6 2)) d (atoi (substr s 9 2)))
       (<= 1 m 12) (<= 1 d 31)))

(defun tb:check-params (rev date approver)
  (cond ((not (and (= (type rev) 'STR) (wcmatch (strcase rev) "@,@@"))) "invalid revision (1-2 letters)")
        ((not (tb:valid-date date)) "invalid date (YYYY-MM-DD)")
        ((not (and (= (type approver) 'STR) (/= (vl-string-trim " " approver) ""))) "approver is empty")
        (T nil)))

;; ((tag . attrib-ename) ...) of an INSERT
(defun tb:attribs (ins / e d r)
  (setq e (entnext ins))
  (while (and e (= (cdr (assoc 0 (setq d (entget e)))) "ATTRIB"))
    (setq r (cons (cons (strcase (cdr (assoc 2 d))) e) r)
          e (entnext e)))
  (reverse r))

(defun tb:now (/ s)
  (setq s (rtos (getvar "CDATE") 2 6))
  (strcat (substr s 1 4) "-" (substr s 5 2) "-" (substr s 7 2) " "
          (substr s 10 2) ":" (substr s 12 2) ":" (substr s 14 2)))

(defun tb:csvq (s / i)
  (setq s (if (= (type s) 'STR) s (vl-princ-to-string s)) i 0)
  (while (setq i (vl-string-search "\"" s i))
    (setq s (strcat (substr s 1 (1+ i)) "\"" (substr s (+ i 2))) i (+ i 2)))
  (strcat "\"" s "\""))

(defun tb:log (path rows / new f)
  (setq new (not (findfile path)))
  (if (setq f (open path "a"))
    (progn
      (if new (write-line "time,drawing,layout,handle,mode,status,detail" f))
      (foreach r rows
        (write-line (strcat (tb:csvq (tb:now)) "," (tb:csvq (getvar "DWGNAME")) ","
                            (tb:csvq (nth 1 r)) "," (tb:csvq (nth 0 r)) ","
                            (tb:csvq (nth 4 r)) "," (tb:csvq (nth 2 r)) "," (tb:csvq (nth 3 r))) f))
      (close f) T)
    (progn (princ (strcat "\nTBUPDATE: cannot write log " path)) nil)))

(defun tb-update (rev date approver dryrun logfile / mode err vals ss i ins atts miss changes tag e d cur new rows res bad)
  (setq mode (if dryrun "dry-run" "apply")
        logfile (if logfile logfile (strcat (getvar "DWGPREFIX") "tb-log.csv")))
  (cond
    ((setq err (tb:check-params rev date approver))
     (setq rows (list (list "" "" "failed" err mode))))
    ((not (tblsearch "BLOCK" *tb-block*))
     (setq rows (list (list "" "" "skipped" (strcat "no block " *tb-block* " in drawing") mode))))
    ((not (setq ss (ssget "X" (list '(0 . "INSERT") (cons 2 *tb-block*)))))
     (setq rows (list (list "" "" "skipped" (strcat "no " *tb-block* " reference in drawing") mode))))
    (T
     (setq vals (list (strcase rev) date (vl-string-trim " " approver)) i 0)
     (repeat (sslength ss)
       (setq ins (ssname ss i) d (entget ins)
             atts (tb:attribs ins) miss nil changes nil bad nil)
       (foreach m *tb-map*
         (if (not (assoc (car m) atts)) (setq miss (cons (car m) miss))))
       (if miss
         (setq res (list "failed" (strcat "missing attribute " (car miss))))
         (progn
           ;; compare and (unless dry run) write
           (foreach m *tb-map*
             (setq tag (car m) e (cdr (assoc tag atts)) d (entget e)
                   cur (cdr (assoc 1 d)) new (nth (cdr m) vals))
             (if (/= cur new)
               (progn
                 (setq changes (cons (strcat tag " " (if (= cur "") "(empty)" cur) " -> " new) changes))
                 (if (not dryrun) (entmod (subst (cons 1 new) (assoc 1 d) d))))))
           (setq changes (reverse changes))
           (cond
             ((null changes) (setq res (list "skipped" "already up to date")))
             (dryrun (setq res (list "would change" (tb:join changes "; "))))
             (T
              (entupd ins)
              ;; assertion: read back
              (foreach m *tb-map*
                (if (/= (cdr (assoc 1 (entget (cdr (assoc (car m) (tb:attribs ins))))))
                        (nth (cdr m) vals))
                  (setq bad (cons (car m) bad))))
              (setq res (if bad
                          (list "failed" (strcat "read-back mismatch " (tb:join bad " ")))
                          (list "done" (tb:join changes "; "))))))))
       (setq d (entget ins)
             rows (cons (list (cdr (assoc 5 d)) (if (assoc 410 d) (cdr (assoc 410 d)) "Model")
                              (car res) (cadr res) mode) rows)
             i (1+ i)))
     (setq rows (reverse rows))))
  (tb:log logfile rows)
  (foreach r rows
    (princ (strcat "\nTBUPDATE " (nth 4 r) ": " (nth 0 r) " " (nth 1 r) " " (nth 2 r) " " (nth 3 r))))
  (mapcar '(lambda (r) (list (nth 0 r) (nth 1 r) (nth 2 r) (nth 3 r))) rows))

(defun tb:join (lst sep / s)
  (setq s "")
  (foreach x lst (setq s (if (= s "") x (strcat s sep x))))
  s)

(defun c:TBUPDATE (/ rev date appr dry)
  (setq rev (getstring "\nRevision: ")
        date (getstring "\nDate (YYYY-MM-DD): ")
        appr (getstring T "\nApproved by: ")
        dry (getstring "\nDry run only? [Yes/No] <No>: "))
  (tb-update rev date appr (wcmatch (strcase dry) "Y*") nil)
  (princ))

(princ "\nupdate-title-block.lsp loaded: (tb-update rev date approver dryrun logfile) or TBUPDATE")
(princ)
