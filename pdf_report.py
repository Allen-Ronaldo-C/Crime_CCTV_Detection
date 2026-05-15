from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import letter
from datetime import datetime

def generate_pdf(results, hashes, output_path):
    doc = SimpleDocTemplate(output_path, pagesize=letter)
    styles = getSampleStyleSheet()
    elements = []

    elements.append(Paragraph("<b>FORENSIC VIDEO ANALYSIS REPORT</b>", styles["Title"]))
    elements.append(Spacer(1, 20))
    elements.append(Paragraph(f"Generated: {datetime.now()}", styles["Normal"]))
    elements.append(Spacer(1, 20))

    for video, data in results.items():
        elements.append(Paragraph(f"<b>{video}</b>", styles["Heading2"]))
        elements.append(Paragraph(f"SHA-256 Hash: {hashes[video]}", styles["Normal"]))
        elements.append(Spacer(1, 10))

        elements.append(Paragraph(f"Persons detected: {len(data['persons'])}", styles["Normal"]))
        elements.append(Paragraph(f"Weapons detected: {len(data['weapons'])}", styles["Normal"]))
        elements.append(Spacer(1, 15))

        if data["weapons"]:
            table = [["Type", "Frame", "Confidence"]]
            for w in data["weapons"]:
                table.append([w["type"], w["frame"], f"{w['confidence']*100:.1f}%"])

            elements.append(Table(table))

        elements.append(Spacer(1, 30))

    doc.build(elements)
