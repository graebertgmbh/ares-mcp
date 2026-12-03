;; A drawing with typical issues, for ares-drawing-qa. Load common.lsp first.
;; The standard: layers A-WALL, A-ANNO-DIMS, A-ANNO-TEXT; text style Standard.
(ex:layer "A-WALL" 1) (ex:layer "A-ANNO-DIMS" 2) (ex:layer "A-ANNO-TEXT" 7) (ex:layer "TEMP" 6)
(ex:rect 0.0 0.0 6000.0 4000.0 "A-WALL")
(ex:line '(0.0 0.0) '(0.0 4000.0) "A-WALL")              ; duplicates the outline's left edge
(ex:line '(240.0 240.0) '(5760.0 240.0) "A-WALL")
(ex:line '(5760.0 240.0) '(5760.0 3760.0) "A-WALL")
(ex:line '(5760.0 3760.0) '(240.0 3760.0) "A-WALL")
(ex:line '(240.0 3760.0) '(240.0 240.6) "A-WALL")         ; near-miss end: stops 0.6 short of the corner
(ex:line '(3000.0 2000.0) '(3000.0 2000.0) "A-WALL")     ; zero length
(ex:line '(1000.0 1000.0) '(2000.0 1000.0) "0")          ; on layer 0
(ex:line '(1000.0 1200.0) '(2000.0 1200.0) "0")          ; on layer 0
(entmake (list '(0 . "STYLE") '(100 . "AcDbSymbolTableRecord") '(100 . "AcDbTextStyleTableRecord")
               '(2 . "HandFont") '(70 . 0) '(40 . 0.0) '(41 . 1.0) '(50 . 0.0) '(71 . 0) '(42 . 2.5)
               '(3 . "arial.ttf") '(4 . "")))
(entmake (list '(0 . "TEXT") '(8 . "A-ANNO-TEXT") '(10 2600.0 2000.0 0.0) '(40 . 250.0) '(1 . "Office") '(7 . "HandFont")))
(entmake (list '(0 . "TEXT") '(8 . "A-ANNO-TEXT") '(10 2650.0 2050.0 0.0) '(40 . 250.0) '(1 . "Room 1.01")))   ; overlaps "Office"
(ex:circle '(9000000.0 9000000.0 0.0) 50.0 "A-WALL")    ; far from the origin
(ex:defblock "OLD_LOGO" (list '((0 . "CIRCLE") (8 . "0") (10 0.0 0.0 0.0) (40 . 100.0))) nil)   ; never inserted
(setvar "CLAYER" "A-ANNO-DIMS")
(command "_.DIMLINEAR" '(0.0 0.0) '(6000.0 0.0) '(3000.0 -800.0))
(command "_.DIMLINEAR" '(0.0 0.0) '(0.0 4000.0) '(-800.0 2000.0))
(entmod (subst '(1 . "4200") (assoc 1 (entget (entlast))) (entget (entlast))))   ; text says 4200, measures 4000
(setvar "CLAYER" "0")
(command "_.DIMLINEAR" '(240.0 3760.0) '(5760.0 3760.0) '(3000.0 4400.0))       ; dimension on layer 0
(princ)
