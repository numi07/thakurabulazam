export default async function handler(req, res) {
    const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
    const referer = req.headers.referer || "";
    const allowedDomain = "thakurabulazam.pro.bd";
    
    if (!referer.includes(allowedDomain) && !referer.includes("localhost")) {
        return res.status(403).json({ 
            success: false, 
            message: "সরাসরি এক্সেস নিষিদ্ধ! ডাটা দেখতে আপনার ওয়েবসাইট ভিজিট করুন।" 
        });
    }

    // ============================================================
    // এডমিন আইডি এবং পাসওয়ার্ড সেট করার অপশন
    // এখানে সরাসরি ইউজারনেম ও পাসওয়ার্ড পরিবর্তন করতে পারেন
    // ============================================================
    const ADMIN_USERNAME = process.env.V_ADMIN_USERNAME;
    const ADMIN_PASSWORD = process.env.V_ADMIN_PASSWORD;

    res.setHeader('Access-Control-Allow-Origin', `https://${allowedDomain}`);

    // GET Request: ডাটা বা সেটিংস লোড করা
    if (req.method === 'GET') {
        const { action, ward, gender } = req.query;

        try {
            // সেটিংস রিকোয়েস্ট
            if (action === 'get_settings') {
                const response = await fetch(`${APPS_SCRIPT_URL}?action=get_settings`);
                if (!response.ok) throw new Error('Settings fetch failed');
                const data = await response.json();
                return res.status(200).json(data);
            }

            // ভোটার ডাটা রিকোয়েস্ট
            const response = await fetch(`${APPS_SCRIPT_URL}?ward=${ward || 'all'}&gender=${gender || 'all'}`);
            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json();
            return res.status(200).json(data);

        } catch (error) {
            return res.status(500).json({ 
                error: "ডাটা সংগ্রহ করতে সমস্যা হয়েছে", 
                details: error.message 
            });
        }
    }

    // POST Request: এডমিন লগইন এবং সেটিংস সেভ করা
    if (req.method === 'POST') {
        try {
            const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
            const { action, username, password, centers } = body;

            // এডমিন লগইন ভেরিফিকেশন
            if (action === 'admin_login') {
                if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
                    return res.status(200).json({ success: true, message: "লগইন সফল হয়েছে।" });
                } else {
                    return res.status(401).json({ success: false, message: "ভুল ইউজারনেম বা পাসওয়ার্ড!" });
                }
            }

            // সেন্টার সেটিংস সংরক্ষণ
            if (action === 'save_settings') {
                if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
                    return res.status(401).json({ success: false, message: "অননুমোদিত এক্সেস! আবার লগইন করুন।" });
                }

                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'save_settings', centers: centers })
                });

                const result = await response.json();
                return res.status(200).json(result);
            }

            return res.status(400).json({ success: false, message: "অপ্রত্যাশিত অনুরোধ" });

        } catch (error) {
            return res.status(500).json({ 
                error: "অনুরোধ সম্পন্ন করতে ব্যর্থ হয়েছে", 
                details: error.message 
            });
        }
    }

    return res.status(405).json({ message: "Method Not Allowed" });
}
