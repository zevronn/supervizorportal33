
import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import './App.css';  // Opsiyonel stil

const bugun = new Date('2026-04-02');

function App() {
  const [veriler, setVeriler] = useState([]);
  const [stats, setStats] = useState({ total: 0 });
  const [kazasisizGun, setKazasizGun] = useState({});

  const excelYukle = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);
      setVeriler(json);
    };
    reader.readAsArrayBuffer(file);
  };

  useEffect(() => {
    if (veriler.length > 0) {
      const total = veriler.length;
      const grouped = veriler.reduce((acc, row) => {
        const isletme = row['İşletme_Adı'] || 'Bilinmeyen';
        if (!acc[isletme]) {
          acc[isletme] = { count: 0, sonTarih: new Date(0), toplamMaliyet: 0 };
        }
        acc[isletme].count++;
        const tarih = new Date(row['Tarih']);
        if (tarih > acc[isletme].sonTarih) acc[isletme].sonTarih = tarih;
        acc[isletme].toplamMaliyet += parseFloat(row['Maliyet'] || 0);
        return acc;
      }, {});

      Object.keys(grouped).forEach(isletme => {
        grouped[isletme].kazasisiz = Math.floor((bugun - grouped[isletme].sonTarih) / (1000 * 60 * 60 * 24));
      });

      setStats({ total });
      setKazasizGun(grouped);
    }
  }, [veriler]);

  return (
    <div className="app">
      <h1>İş Kazası Takip Sistemi</h1>
      <input type="file" accept=".xlsx" onChange={excelYukle} />

      {veriler.length > 0 && (
        <>
          <h2>Toplam Kaza: {stats.total}</h2>
          <table>
            <thead>
              <tr>
                <th>İşletme</th>
                <th>Kaza Sayısı</th>
                <th>Son Kaza Tarihi</th>
                <th>Kazasız Gün</th>
                <th>Toplam Maliyet (TL)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(kazasisizGun).map(([isletme, info]) => (
                <tr key={isletme}>
                  <td>{isletme}</td>
                  <td>{info.count}</td>
                  <td>{info.sonTarih.toLocaleDateString('tr-TR')}</td>
                  <td>{info.kazasisiz}</td>
                  <td>{info.toplamMaliyet.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default App;
