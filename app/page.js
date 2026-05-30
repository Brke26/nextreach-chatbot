"use client";

import { useState } from "react";

const questions = [
  { key: "name", text: "Merhaba! Ben NextReach Assistant. Öncelikle adınızı öğrenebilir miyim?" },
  { key: "company", text: "Teşekkürler. Hangi şirket adına ulaşıyorsunuz?" },
  { key: "email", text: "Size dönüş yapabilmemiz için e-posta adresinizi paylaşır mısınız?" },
  { key: "reason", text: "NextReach ile ilgili en çok neyi öğrenmek istiyorsunuz? Örneğin fiyat, demo, entegrasyon veya ürün detayları." },
  { key: "teamSize", text: "Ekibiniz yaklaşık kaç kişilik?" },
  { key: "urgency", text: "Bu konu sizin için ne kadar acil? Bugün, bu hafta, bu ay gibi yazabilirsiniz." },
];

function calculateLeadScore(lead) {
  let score = 0;

  if (lead.name?.length > 1) score += 10;
  if (lead.company?.length > 1) score += 20;
  if (lead.email?.includes("@")) score += 20;
  if (lead.reason?.length > 10) score += 20;

  const text = `${lead.reason} ${lead.urgency} ${lead.teamSize}`.toLowerCase();

  if (text.includes("demo")) score += 10;
  if (text.includes("price") || text.includes("fiyat")) score += 5;
  if (text.includes("today") || text.includes("bugün") || text.includes("acil")) score += 15;
  if (text.includes("10") || text.includes("20") || text.includes("50") || text.includes("100")) score += 10;

  if (score >= 75) return "Hot";
  if (score >= 45) return "Warm";
  return "Cold";
}

export default function Home() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: questions[0].text },
  ]);

  const [input, setInput] = useState("");
  const [step, setStep] = useState(0);
  const [lead, setLead] = useState({});
  const [finished, setFinished] = useState(false);

  const sendMessage = () => {
    const value = input.trim();
    if (!value || finished) return;

    if (questions[step].key === "email" && !value.includes("@")) {
      setMessages([
        ...messages,
        { sender: "user", text: value },
        {
          sender: "bot",
          text: "Lütfen geçerli bir e-posta adresi girin. Örneğin: name@company.com",
        },
      ]);
      setInput("");
      return;
    }

    const currentQuestion = questions[step];

    const updatedLead = {
      ...lead,
      [currentQuestion.key]: value,
    };

    const newMessages = [...messages, { sender: "user", text: value }];

    if (step < questions.length - 1) {
      const nextQuestion = questions[step + 1];

      setMessages([
        ...newMessages,
        { sender: "bot", text: nextQuestion.text },
      ]);

      setLead(updatedLead);
      setStep(step + 1);
      setInput("");
      return;
    }

    const leadScore = calculateLeadScore(updatedLead);

    const completedLead = {
      ...updatedLead,
      score: leadScore,
      createdAt: new Date().toLocaleString(),
    };

    const existingLeads = JSON.parse(
      localStorage.getItem("nextreach_leads") || "[]"
    );

    localStorage.setItem(
      "nextreach_leads",
      JSON.stringify([completedLead, ...existingLeads])
    );

    setMessages([
      ...newMessages,
      {
        sender: "bot",
        text: `Teşekkürler ${updatedLead.name}. Talebinizi aldık. Satış ekibimiz sizinle iletişime geçecek. Lead kalitesi: ${leadScore}.`,
      },
    ]);

    setLead(completedLead);
    setFinished(true);
    setInput("");
  };

  return (
    <main className="min-h-screen bg-slate-100 text-black">
      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-sm font-semibold text-blue-600 mb-3">
              NextReach B2B SaaS
            </p>

            <h1 className="text-4xl font-bold mb-4">
              Turn landing page visitors into qualified sales leads.
            </h1>

            <p className="text-gray-600 mb-6">
              Form yerine konuşma tabanlı bir iletişim akışı. Ziyaretçiyi
              karşılar, ihtiyacını anlar ve satış ekibi için aksiyon alınabilir
              lead oluşturur.
            </p>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-xl p-4 shadow">
                <p className="text-2xl font-bold">%1.8</p>
                <p className="text-sm text-gray-500">Current form CR</p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow">
                <p className="text-2xl font-bold">6</p>
                <p className="text-sm text-gray-500">Lead questions</p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow">
                <p className="text-2xl font-bold">Hot</p>
                <p className="text-sm text-gray-500">Lead scoring</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-blue-600 text-white p-4">
              <h2 className="font-bold">NextReach Assistant</h2>
              <p className="text-sm text-blue-100">Sales contact chatbot</p>
            </div>

            <div className="h-96 overflow-y-auto p-4 bg-gray-50">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`mb-3 p-3 rounded-xl max-w-[85%] text-sm ${
                    msg.sender === "bot"
                      ? "bg-white border text-gray-900"
                      : "bg-blue-600 text-white ml-auto"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            <div className="p-4 border-t bg-white">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  disabled={finished}
                  placeholder={
                    finished ? "Talep kaydedildi" : "Cevabınızı yazın..."
                  }
                  className="flex-1 border rounded-xl p-3 text-black placeholder-gray-400"
                />

                <button
                  onClick={sendMessage}
                  disabled={finished}
                  className="bg-blue-600 text-white px-5 rounded-xl disabled:bg-gray-400"
                >
                  Gönder
                </button>
              </div>

              <p className="text-xs text-gray-400 mt-2">
                Demo verisi localStorage içinde saklanır.
              </p>

              <div className="flex justify-between items-center mt-4">
                <button
                  onClick={() => window.location.reload()}
                  className="text-sm text-blue-600 font-medium"
                >
                  Yeni Talep Başlat
                </button>

                <a
                  href="/admin"
                  className="text-sm bg-black text-white px-4 py-2 rounded-lg"
                >
                  Admin View
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}