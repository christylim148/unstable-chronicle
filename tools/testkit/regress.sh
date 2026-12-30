# the whole set of checks on /tmp/t/test.html, two groups side by side, results in /tmp/q/reg. regress.sh ; then: grep -L OK ...
mkdir -p /tmp/q/reg; rm -f /tmp/q/reg/*.txt; cd /tmp/t
r() { n=$1; shift; timeout 150 "$@" > /tmp/q/reg/$n.txt 2>&1; echo "exit $?" >> /tmp/q/reg/$n.txt; }
( r kitsame node kitsame.js; r prauto node prauto.js; r prplay node prplay.js 1280 720; r prplayT node prplay.js 844 390 touch; r brplay node brplay.js 1280 720; r brplayT node brplay.js 390 844 touch; r pltest node pltest.js /tmp/q/pl 1280 720 no spear 5; r pltestT node pltest.js /tmp/q/pl844 844 390 touch sword 3; r sktest node sktest.js; r nospear node nospear.js 6; r skval node skval.js ) &
( r rkui node rkui.js /tmp/q/rkui 1280 720; r rkuiT node rkui.js /tmp/q/rkuiT 844 390 touch; r rkrun node rkrun.js; r kbmenu node kbmenu.js; r rkfx node rkfx.js; r trmodes node trmodes.js; r lp2 node lp2.js; r move node move.js ) &
( r mflow node mprk.js flow; r mtime node mprk.js time; r mrace node mprk.js race; r mleave node mprk.js leave; r mp node mp.js 40 0.02; r mptower node mptower.js; r lp3 node lp3.js; r twui node twui.js /tmp/q/twui 1280 720; r twmisc node twmisc.js ) &
wait; echo done > /tmp/q/reg/DONE
