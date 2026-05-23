# 成績管理系統

Flask + CSV 的輕量 CRUD 成績登入系統。

## 專案結構

```
grade_system/
├── app.py              # Flask 主程式（API + 路由）
├── requirements.txt
├── data/
│   └── grades.csv      # 成績資料（自動建立）
├── templates/
│   └── index.html      # 主頁面
└── static/
    ├── style.css        # 樣式
    └── app.js           # 前端邏輯（fetch API）
```

## 快速啟動

```bash
# 1. 安裝依賴
pip install -r requirements.txt

# 2. 啟動伺服器
python app.py

# 3. 開啟瀏覽器
# http://127.0.0.1:5000
```

## API 端點

| 方法   | 路徑                | 說明     |
|--------|---------------------|----------|
| GET    | /api/grades         | 取得全部（支援 ?q= 搜尋）|
| POST   | /api/grades         | 新增一筆  |
| PUT    | /api/grades/<id>    | 修改一筆  |
| DELETE | /api/grades/<id>    | 刪除一筆  |

## CSV 欄位

`id, name, subject, score, date`
