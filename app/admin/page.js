"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    const savedLeads = JSON.parse(localStorage.getItem("nextreach_leads") || "[]");
    setLeads(savedLeads);
  }, []);

  const clearLeads = () => {
    localStorage.removeItem("nextreach_leads");
    setLeads([]);
  };

  const hotCount = leads.filter((lead) => lead.score === "Hot").length;
  const warmCount = leads.filter((lead) => lead.score === "Warm").length;
  const coldCount = leads.filter((lead) => lead.score === "Cold").length;

  const getBadgeColor = (score) => {
    if (score === "Hot") return "bg-red-100 text-red-700";
    if (score === "Warm") return "bg-yellow-100 text-yellow-700";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <main className="min-h-screen bg-slate-100 text-black p-8">
      <div className="max-w-6xl mx-auto">

        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">NextReach Admin View</h1>
            <p className="text-gray-600">
              Sales ekibinin gelen iletişim taleplerini takip ettiği iç ekran.
            </p>
          </div>

          <a
            href="/"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Chatbot'a Dön
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-sm text-gray-500">Total Leads</p>
            <p className="text-3xl font-bold">{leads.length}</p>
          </div>

          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-sm text-gray-500">Hot Leads</p>
            <p className="text-3xl font-bold text-red-600">{hotCount}</p>
          </div>

          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-sm text-gray-500">Warm Leads</p>
            <p className="text-3xl font-bold text-yellow-600">{warmCount}</p>
          </div>

          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-sm text-gray-500">Cold Leads</p>
            <p className="text-3xl font-bold text-gray-600">{coldCount}</p>
          </div>
        </div>

        <div className="flex justify-end mb-4">
          <button
            onClick={clearLeads}
            className="bg-black text-white px-4 py-2 rounded-lg"
          >
            Tümünü Temizle
          </button>
        </div>

        <div className="bg-white rounded-xl shadow overflow-hidden">
          {leads.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Henüz kayıtlı lead yok.
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="p-4">Lead</th>
                  <th className="p-4">Şirket</th>
                  <th className="p-4">E-posta</th>
                  <th className="p-4">İhtiyaç</th>
                  <th className="p-4">Ekip</th>
                  <th className="p-4">Aciliyet</th>
                  <th className="p-4">Skor</th>
                  <th className="p-4">Tarih</th>
                </tr>
              </thead>

              <tbody>
                {leads.map((lead, index) => (
                  <tr key={index} className="border-b align-top">
                    <td className="p-4 font-medium">{lead.name}</td>
                    <td className="p-4">{lead.company}</td>
                    <td className="p-4">{lead.email}</td>
                    <td className="p-4 max-w-xs">{lead.reason}</td>
                    <td className="p-4">{lead.teamSize}</td>
                    <td className="p-4">{lead.urgency}</td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${getBadgeColor(
                          lead.score
                        )}`}
                      >
                        {lead.score}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-500">
                      {lead.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p className="text-sm text-gray-500 mt-4">
          Not: Bu MVP’de veriler localStorage içinde saklanır. Production için
          Supabase veya PostgreSQL gibi kalıcı bir veritabanı önerilir.
        </p>
      </div>
    </main>
  );
}