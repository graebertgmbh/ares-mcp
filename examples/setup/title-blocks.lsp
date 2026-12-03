;; A title block with attributes in paper space (the first layout, e.g. Sheet1 or Layout1), for ares-title-block-batch. Load common.lsp first.
(ex:layer "TITLE" 7)
(ex:defblock "TITLEBLOCK"
  (list (list '(0 . "LWPOLYLINE") '(100 . "AcDbEntity") '(8 . "0") '(100 . "AcDbPolyline") '(90 . 4) '(70 . 1)
              '(10 0.0 0.0) '(10 180.0 0.0) '(10 180.0 40.0) '(10 0.0 40.0)))
  (list (list "TITLE" "Drawing title" "" 5.0 30.0) (list "DRAWN" "Drawn by" "" 5.0 20.0)
        (list "APPROVED" "Approved by" "" 60.0 20.0) (list "DATE" "Date" "" 5.0 10.0)
        (list "REVISION" "Revision" "" 60.0 10.0)))
(ex:insert "TITLEBLOCK" '(215.0 3.0 0.0) "TITLE"
  (list (list "TITLE" "Office layout" 5.0 30.0) (list "DRAWN" "J. Doe" 5.0 20.0)
        (list "APPROVED" "" 60.0 20.0) (list "DATE" "2026-11-01" 5.0 10.0) (list "REVISION" "B" 60.0 10.0))
  (car (vl-remove "Model" (layoutlist))))
(ex:rect 0.0 0.0 6000.0 4000.0 "0")
;; Make room for the title block: shorten the layout's model viewport so its bottom edge is at y 70.5.
(if (setq ss (ssget "X" (list '(0 . "VIEWPORT") (cons 410 (car (vl-remove "Model" (layoutlist)))) '(-4 . "<") '(41 . 250.0))))
  (progn (setq vp (entget (ssname ss 0)))
         (setq c (cdr (assoc 10 vp)))
         (setq vp (subst (cons 41 160.0) (assoc 41 vp) vp))
         (entmod (subst (list 10 (car c) 150.5 0.0) (assoc 10 vp) vp))))
(princ)
