from flask import Flask, render_template, request, jsonify
import csv, os, uuid
from datetime import datetime

app = Flask(__name__)

DATA_FILE = os.path.join(os.path.dirname(__file__), 'data', 'grades.csv')
FIELDS = ['id', 'name', 'subject', 'score', 'date']

def ensure_csv():
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    if not os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'w', newline='', encoding='utf-8') as f:
            csv.DictWriter(f, fieldnames=FIELDS).writeheader()

def read_all():
    ensure_csv()
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        return list(csv.DictReader(f))

def write_all(rows):
    with open(DATA_FILE, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)

# ── Pages ──────────────────────────────────────────
@app.route('/')
def index():
    return render_template('index.html')

# ── API ────────────────────────────────────────────
@app.route('/api/grades', methods=['GET'])
def get_grades():
    rows = read_all()
    q = request.args.get('q', '').strip().lower()
    if q:
        rows = [r for r in rows if q in r['name'].lower() or q in r['subject'].lower()]
    return jsonify(rows)

@app.route('/api/grades', methods=['POST'])
def create_grade():
    data = request.json
    errors = validate(data)
    if errors:
        return jsonify({'error': errors}), 400
    row = {
        'id': str(uuid.uuid4())[:8],
        'name': data['name'].strip(),
        'subject': data['subject'].strip(),
        'score': str(data['score']),
        'date': data.get('date') or datetime.now().strftime('%Y-%m-%d')
    }
    rows = read_all()
    rows.append(row)
    write_all(rows)
    return jsonify(row), 201

@app.route('/api/grades/<id>', methods=['PUT'])
def update_grade(id):
    data = request.json
    errors = validate(data)
    if errors:
        return jsonify({'error': errors}), 400
    rows = read_all()
    for r in rows:
        if r['id'] == id:
            r['name'] = data['name'].strip()
            r['subject'] = data['subject'].strip()
            r['score'] = str(data['score'])
            r['date'] = data.get('date') or r['date']
            write_all(rows)
            return jsonify(r)
    return jsonify({'error': '找不到該筆資料'}), 404

@app.route('/api/grades/<id>', methods=['DELETE'])
def delete_grade(id):
    rows = read_all()
    new_rows = [r for r in rows if r['id'] != id]
    if len(new_rows) == len(rows):
        return jsonify({'error': '找不到該筆資料'}), 404
    write_all(new_rows)
    return jsonify({'ok': True})

def validate(data):
    if not data.get('name', '').strip():
        return '姓名不得為空'
    if not data.get('subject', '').strip():
        return '科目不得為空'
    try:
        s = float(data.get('score', ''))
        if not (0 <= s <= 100):
            return '成績需介於 0–100'
    except (ValueError, TypeError):
        return '成績須為數字'
    return None

# if __name__ == '__main__':
#    ensure_csv()
#    app.run(debug=True)

# 改成
if __name__ == '__main__':
    ensure_csv()
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
