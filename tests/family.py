from playwright.sync_api import sync_playwright
from pathlib import Path
import os

with sync_playwright() as pw:
    b = pw.chromium.launch(**({"executable_path": os.environ["CHROME"]} if "CHROME" in os.environ else {}))
    p = b.new_page(viewport={"width": 360, "height": 760})
    p.set_default_timeout(5000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.clock.set_fixed_time("2026-12-25T10:00:00Z")
    p.goto(Path("index.html").resolve().as_uri())
    run = p.evaluate
    def click(key):
        p.locator('[data-a="'+key+'"]').filter(visible=True).first.click()
    assert run("allRecipes().length===250 && planPreview().length===7")
    run("slotPanel(1)")
    click("lunch:1")
    p.locator('[data-a^="lunchPick:"]').first.click()
    assert run("Number.isInteger(lunch(week+1))")
    run("slotSet(1,'out')")
    assert run("()=>{let meals=[];needs(plan,(a,b,c,i,r,l)=>{if(i===1)meals.push(l)});return meals.length>0&&meals.every(Boolean)}")
    run("swapDays(1,2)")
    assert run("off(week+2)==='out' && Number.isInteger(lunch(week+2))")
    run("slotSet(2,'away')")
    assert run("()=>{let ok=true;needs(plan,(a,b,c,i)=>{if(i===2)ok=false});return ok}")
    assert run("""()=>{const {name,unit,q}=recipes[plan[0]].items[0];write('inventory')[priceKey(name,unit)]={name,unit,q:q/2};
    let val; needs(plan,(a,b,c,i)=>{if(!i&&a===name)val=c});return val===q/2}""")
    run("calendarExport()")
    with p.expect_download() as file:
        click("download")
    assert file.value.path().read_text().replace("\n ","").count("BEGIN:VEVENT")==6
    run("familyOptions()")
    p.fill('[name="adults"]','2')
    p.fill('[name="kids"]','2')
    run("document.querySelector('#plannerOptions').requestSubmit()")
    assert run("portionCount()===3")
    run("extraAction('nextWeek')")
    click("apply")
    assert run("document.documentElement.scrollWidth<=innerWidth")
    assert not errors, errors
    print("Family OK")
