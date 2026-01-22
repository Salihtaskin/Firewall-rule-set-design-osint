# Kurumsal Ağ Güvenliği Projesi Web Sunumu

This project is a web-based presentation of the Firewall Solutions Assignment report.
It contains two versions:
1. **Static HTML**: Works without any server installation.
2. **Flask Version**: A Python web server version (optional).

## 1. How to Open (Static Version)
Simply double-click the file below:
`project/static/index.html`

The report will open in your default browser.

## 2. How to Run (Flask Version)
If you want to run the python server:

1. Open a terminal in the `project` folder.
2. Create virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
3. Install Flask:
   ```bash
   pip install flask
   ```
4. Run the app:
   ```bash
   cd flask_app
   python app.py
   ```
5. Open http://127.0.0.1:5000

## 3. How to Export to PDF
Click the **"🖨️ PDF / Yazdır"** button at the top right of the page.
Select "Save to PDF" (PDF olarak kaydet) in the print dialog.
Ensure "Background graphics" (Arka plan grafikleri) is CHECKED in print settings for best look.
