"""Crea una copia del mockup con un gancio per i test (window.__t).
La copia serve solo alle prove, non va consegnata.

Uso:  python3 mockup/tools/build_test.py   ->  mockup/tools/out_test.html
"""
import pathlib

mock = pathlib.Path(__file__).resolve().parent.parent
d = (mock / "Un-solo-viaggio_mockup.html").read_text(encoding="utf-8")
hook = (
    "window.__t = { get S() { return S; }, get OT() { return OT; }, get ui() { return ui; }, "
    "ACT: ACT, E: E, goTo: goTo, get rules() { return rules; }, WD: WD, fLong: fLong, "
    "SCENES: SCENES, renderAll: renderAll, replyKeys: replyKeys, callMode: callMode, "
    "liveStart: liveStart, remDate: remDate, remAvail: remAvail, termOf: termOf, wdBefore: wdBefore, "
    "isWork: isWork, busOf: busOf, REASONS: REASONS, MODES: MODES, phoneClock: phoneClock, "
    "csv: typeof CSV !== 'undefined' ? CSV : null };\nui.menu = false;\nrenderHero();"
)
assert d.count("ui.menu = false;\nrenderHero();") == 1
d = d.replace("ui.menu = false;\nrenderHero();", hook)
(mock / "tools" / "out_test.html").write_text(d, encoding="utf-8")
print("ok")
