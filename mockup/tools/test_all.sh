#!/bin/bash
# Lancia tutte le prove, quattro alla volta. Uso: bash mockup/tools/test_all.sh   (dopo build.py)
cd "$(dirname "$0")" && python3 build_test.py >/dev/null || exit 1
one() { d=${5#-}; r=$(FAKEDATE=$d MOCKVOICE=$6 timeout 120 node run.mjs out_test.html test$1.js $2 $3 $4 2>&1); if grep -q '"fails": 0' <<<"$r" && grep -q 'PAGINA: nessuno' <<<"$r"; then echo "ok    test$1 $2 $5"; else echo "ERRORE test$1 $2 $5"; grep -E 'FAIL|ERRORE|EXC|CON ' <<<"$r" | cut -c1-400; fi; }
export -f one
{ for t in 1 2 4 6 7 8 10; do echo "$t 1440 900 0"; done; echo "3 1440 900 0 - 1"
  for z in "1440 900 0" "820 1180 0" "600 900 1" "390 844 1"; do for t in 5 9; do echo "$t $z"; done; done; echo "10 390 844 1"
  for d in 2026-12-31 2027-01-05 2027-03-25 2027-04-30 2028-02-25; do for t in 1 6 8 10; do echo "$t 1440 900 0 $d"; done; done
} | xargs -P 4 -I{} bash -c 'one {}' | sort | tee /tmp/usv_test.log
! grep -q ERRORE /tmp/usv_test.log
