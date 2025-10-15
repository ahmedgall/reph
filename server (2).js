import express from "express";
import fs from "fs";
import cors from "cors";
const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

// تحميل قاعدة البيانات
function loadDB() {
  const data = fs.readFileSync("data.json");
  return JSON.parse(data);
}

// حفظ قاعدة البيانات
function saveDB(db) {
  fs.writeFileSync("data.json", JSON.stringify(db, null, 2));
}

// تسجيل مستخدم جديد
app.post("/api/register", (req, res) => {
  const { username, ref } = req.body;
  if (!username) return res.status(400).json({ error: "اسم المستخدم مطلوب" });

  let db = loadDB();
  let user = db.users.find(u => u.username === username);
  if (!user) {
    user = { username, balance: 0, refs: 0 };
    db.users.push(user);
  }

  // لو فيه إحالة
  if (ref && ref !== username) {
    let refUser = db.users.find(u => u.username === ref);
    if (refUser) {
      refUser.balance += 1.5;
      refUser.refs += 1;
    }
  }

  saveDB(db);
  res.json({ success: true, user });
});

// الحصول على بيانات المستخدم
app.get("/api/user/:username", (req, res) => {
  const db = loadDB();
  const user = db.users.find(u => u.username === req.params.username);
  if (!user) return res.status(404).json({ error: "المستخدم غير موجود" });
  res.json(user);
});

// طلب سحب (تجريبي)
app.post("/api/withdraw", (req, res) => {
  const { username, number } = req.body;
  const db = loadDB();
  const user = db.users.find(u => u.username === username);
  if (!user) return res.status(404).json({ error: "المستخدم غير موجود" });

  if (user.balance < 10) {
    return res.json({ success: false, msg: "الحد الأدنى للسحب 10 جنيه" });
  }

  // في النسخة النهائية ممكن تربط البوت هنا
  console.log(`🔔 طلب سحب من ${username} - ${user.balance} جنيه - رقم ${number}`);

  user.balance = 0;
  saveDB(db);
  res.json({ success: true, msg: "تم استلام طلب السحب (تجريبي)" });
});

app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
