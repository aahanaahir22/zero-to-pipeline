"""Build fillable prospecting resources alongside the public case study."""
import csv
import json
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor

out = Path("dist/reports")
resources = []
prompts = {
    "Ideal customer profile": ["What business model depends on a digital buying journey?", "Which visible signal suggests a change is needed now?", "Who owns the problem and who signs off?", "Which evidence would disqualify this account?"],
    "Account plan": ["Record the business priority and its public source.", "Map the champion, approver and technical reviewer.", "What is the cost of leaving the workflow unchanged?", "Agree on a next action with a named owner and date."],
    "LinkedIn outreach": ["Connect · I noticed [specific change]. How is your team handling [task]?", "Pitch · I build [solution] for [buyer]. Would a short workflow sketch help?", "Follow up · One detail worth checking is [constraint]. May I share an example?", "Close · I will leave this here. Thank you for considering it."],
    "Cold email sequence": ["Subject · A question about [specific buyer journey]", "Opening · I saw [public signal]. How do you currently handle [friction]?", "Follow-up · Would a comparison of [two approaches] help your decision?", "Close · I will stop following up. Feel free to reach out if priorities change."],
    "Discovery questions": ["Walk me through the last enquiry from start to finish.", "Where does someone need to step in manually?", "Which delay has the greatest commercial consequence?", "Who will decide whether the first release is successful?"],
    "Needs analysis": ["Describe the buyer task and the current workaround.", "Quantify the impact using a buyer-confirmed baseline.", "Separate launch requirements from later improvements.", "Write one observable acceptance test per priority."],
    "Commercial proposal": ["Summarize the agreed problem and measurable objective.", "List deliverables, exclusions, dependencies and revision limits.", "Specify currency, milestone fees, taxes and payment dates.", "Define acceptance, change approval and the next decision date."],
    "Objection handling": ["Price · Which outcome is hardest to justify at this level?", "Competition · Are scope and support terms comparable?", "Timing · Which dependency needs to clear first?", "Confirm the concern in the buyer's words before proposing a trade-off."],
    "Competitor battlecard": ["Which alternative is the buyer evaluating, including doing nothing?", "Compare implementation, ownership and recurring costs.", "Record dated sources and flag unverified claims.", "Where is the alternative a better fit?"],
    "Mutual action plan": ["Buyer and seller agree on the target launch outcome.", "Assign each prerequisite an owner and a delivery date.", "Set a review date for security, content and sign-off.", "Agree how to escalate a missed milestone."],
    "Weekly performance": ["State the week, market and cohort definition.", "Record pitches, positive replies and first meetings separately.", "Compare closed revenue with target in the same currency.", "Identify one constraint and one test for next week."],
    "Customer onboarding": ["Confirm sponsor, delivery lead and preferred communication.", "Agree the first milestone and acceptance owner.", "Request minimum access via secure invitations.", "Schedule the kickoff and record unresolved dependencies."],
    "Delivery and handover": ["Run the agreed acceptance checks with the buyer.", "Transfer ownership, documentation and recovery procedures.", "Record exceptions and assign remaining issues.", "Confirm sign-off, support window and access removal."],
}
for i, (title, questions) in enumerate(prompts.items()):
    filename = f"guide-{i+1}.pdf"
    resources.append([title, filename])
    doc = canvas.Canvas(str(out / filename), pagesize=(595,842))
    doc.setTitle(title)
    doc.setFillColor(HexColor("#111313"))
    doc.rect(0,675,595,167,fill=1,stroke=0)
    doc.setFillColor(HexColor("#DFFF42"))
    doc.setFont("Helvetica-Bold",11)
    doc.drawString(38,793,"ZERO / PIPELINE      +      REUSABLE SALES WORKSHEET")
    doc.setFont("Helvetica-Bold",32)
    doc.drawString(38,715,title)
    for j, question in enumerate(questions):
        y=630-145*j
        doc.setFillColor(HexColor("#176B52"))
        doc.setFont("Helvetica-Bold",12)
        doc.drawString(38,y,question)
        doc.acroForm.textfield(name=f"answer{j}",tooltip=question,x=38,y=y-106,width=515,height=90,
            fieldFlags="multiline",fontSize=11,maxlen=440,borderWidth=1,
            borderColor=HexColor("#A6B4AD"),fillColor=HexColor("#F4F4EB"))
    doc.setFont("Helvetica",10)
    doc.drawString(38,45,"Aahana Ahir     /     Complete in a PDF form reader and save a working copy.")
    doc.showPage()
    doc.save()

with (out/"prospects.csv").open("w") as f:
    csv.writer(f).writerow("Company Market Industry Size Role Problem Maturity Signals Channel Personalization Value Probability FollowUp Next Outcome Stage Fit Need Access Potential Urgency Framework Evidence".split())
resources.append(["Prospect research","prospects.csv"])
for name in ["Lead qualification","Pricing negotiation","Pipeline report","Revenue forecast"]:
    resources.append([name,name.replace(" ","-")+".xlsx"])
Path("dist/resources.js").write_text("const resources="+json.dumps(resources)+";\n")
