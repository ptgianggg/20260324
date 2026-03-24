const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 2525,
    secure: false, // bắt buộc false cho 2525
    auth: {
        user: "34482f5410fe70",
        pass: "1c36984207348f",
    },
});

async function test() {
    try {
        let info = await transporter.sendMail({
            from: 'admin@haha.com',
            to: 'test@gmail.com',
            subject: "Test Mailtrap",
            text: "Hello",
            html: `<b>Hello từ Mailtrap 🚀</b>`,
        });

        console.log("✅ Gửi mail thành công");
    } catch (error) {
        console.error("❌ Lỗi:", error);
    }
}

test();