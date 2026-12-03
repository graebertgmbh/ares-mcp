;; Door blocks with attributes: one duplicate tag, one empty fire rating, plus a window block
;; (for ares-attribute-extraction). Load common.lsp first.
(ex:layer "A-DOOR" 3) (ex:layer "A-DOOR-EXT" 1) (ex:layer "A-GLAZ" 4)
(setq ex:doortags (list (list "TAG" "Door tag" "" 0.0 -200.0) (list "WIDTH" "Width" "" 0.0 -400.0)
                        (list "HEIGHT" "Height" "" 0.0 -600.0) (list "FIRE_RATING" "Fire rating" "" 0.0 -800.0)))
(ex:defblock "DOOR_SINGLE"
  (list '((0 . "LINE") (8 . "0") (10 0.0 0.0 0.0) (11 900.0 0.0 0.0)) '((0 . "LINE") (8 . "0") (10 0.0 0.0 0.0) (11 0.0 900.0 0.0)))
  ex:doortags)
(ex:defblock "DOOR_DOUBLE" (list '((0 . "LINE") (8 . "0") (10 0.0 0.0 0.0) (11 1800.0 0.0 0.0))) ex:doortags)
(ex:defblock "WINDOW" (list '((0 . "LINE") (8 . "0") (10 0.0 0.0 0.0) (11 1200.0 0.0 0.0)))
  (list (list "TAG" "Window tag" "" 0.0 -200.0)))
(defun ex:door (blk x tag w h fr lay)
  (ex:insert blk (list x 0.0 0.0) lay
    (list (list "TAG" tag 0.0 -200.0) (list "WIDTH" w 0.0 -400.0) (list "HEIGHT" h 0.0 -600.0) (list "FIRE_RATING" fr 0.0 -800.0))
    "Model"))
(ex:door "DOOR_SINGLE" 0.0 "D01" "900" "2100" "EI30" "A-DOOR")
(ex:door "DOOR_SINGLE" 2000.0 "D02" "900" "2100" "" "A-DOOR")
(ex:door "DOOR_DOUBLE" 4000.0 "D03" "1800" "2100" "EI60" "A-DOOR-EXT")
(ex:door "DOOR_SINGLE" 7000.0 "D04" "1000" "2100" "EI30" "A-DOOR")
(ex:door "DOOR_SINGLE" 9000.0 "D04" "1000" "2100" "EI30" "A-DOOR")
(ex:door "DOOR_SINGLE" 11000.0 "D05" "800" "2000" "-" "A-DOOR")
(ex:insert "WINDOW" '(0.0 3000.0 0.0) "A-GLAZ" (list (list "TAG" "W01" 0.0 -200.0)) "Model")
(princ)
