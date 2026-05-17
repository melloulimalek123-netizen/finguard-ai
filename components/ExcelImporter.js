'use client';

import { useState } from 'react';
import * as XLSX from 'xlsx';
import { UploadCloud, CheckCircle, AlertCircle } from 'lucide-react';

export default function ExcelImporter({ onImportSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setError('');
      setSuccess('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Veuillez sélectionner un fichier.");
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON
        const rawJson = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        // Expect headers on first row
        const headers = rawJson[0];
        const rows = rawJson.slice(1);
        
        // Find probable indexes
        const findIndex = (keywords) => headers.findIndex(h => {
          if (!h) return false;
          const lower = h.toString().toLowerCase();
          return keywords.some(k => lower.includes(k));
        });

        const dateIdx = findIndex(['date']);
        const amountIdx = findIndex(['montant', 'amount', 'valeur']);
        const typeIdx = findIndex(['type', 'catégorie', 'category']);
        const descIdx = findIndex(['description', 'libellé', 'nom', 'titre']);

        if (dateIdx === -1 || amountIdx === -1) {
          setError("Impossible de trouver les colonnes 'Date' et 'Montant' dans le fichier Excel.");
          setLoading(false);
          return;
        }

        const transactions = [];
        for (const row of rows) {
          if (!row || row.length === 0 || !row[dateIdx]) continue;
          
          let dateStr = row[dateIdx];
          // Handle Excel date format
          if (typeof dateStr === 'number') {
            const dateObj = new Date(Date.UTC(0, 0, dateStr - 1));
            dateStr = dateObj.toISOString().split('T')[0];
          } else {
             dateStr = new Date(dateStr).toISOString().split('T')[0];
          }

          let amount = parseFloat(row[amountIdx]);
          if (isNaN(amount)) continue;
          
          let type = amount >= 0 ? 'income' : 'expense';
          let category = row[typeIdx] || (amount >= 0 ? 'Revenus' : 'Divers');
          if (typeof category === 'string' && category.toLowerCase().includes('salaire')) {
            type = 'income';
          }

          transactions.push({
            date: dateStr,
            amount: Math.abs(amount),
            type: type,
            category: category.toString(),
            description: row[descIdx] ? row[descIdx].toString() : 'Import Excel'
          });
        }

        if (transactions.length === 0) {
          setError("Aucune transaction valide trouvée dans le fichier.");
          setLoading(false);
          return;
        }

        // Send to API
        const token = localStorage.getItem('finguard_token');
        const res = await fetch('/api/transactions/import', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ transactions })
        });

        if (res.ok) {
          setSuccess(`${transactions.length} transactions importées avec succès !`);
          setFile(null);
          if (onImportSuccess) onImportSuccess();
        } else {
          const errData = await res.json();
          setError(errData.error || "Erreur lors de l'importation côté serveur.");
        }
        setLoading(false);
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la lecture du fichier Excel.");
      setLoading(false);
    }
  };

  return (
    <div className="card fade-in" style={{ padding: '2rem', textAlign: 'center', border: '2px dashed var(--color-purple)', background: 'rgba(123, 44, 191, 0.05)' }}>
      <UploadCloud size={48} color="var(--color-purple-light)" style={{ marginBottom: '1rem', margin: '0 auto' }} />
      <h3 style={{ marginBottom: '0.5rem' }}>Importez vos relevés</h3>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Glissez-déposez ou sélectionnez un fichier .xlsx ou .xls
      </p>
      
      <input 
        type="file" 
        accept=".xlsx, .xls"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        id="excel-upload"
      />
      
      <label htmlFor="excel-upload" style={{
        display: 'inline-block',
        cursor: 'pointer',
        background: 'var(--color-dark-blue-1)',
        padding: '0.75rem 1.5rem',
        borderRadius: '8px',
        fontWeight: 'bold',
        transition: 'all 0.2s ease',
        border: '1px solid var(--color-dark-blue-2)'
      }}>
        {file ? file.name : "Choisir un fichier"}
      </label>

      {file && (
        <div style={{ marginTop: '1.5rem' }}>
          <button onClick={handleUpload} disabled={loading} style={{ width: '100%' }}>
            {loading ? "Importation en cours..." : "Lancer l'importation"}
          </button>
        </div>
      )}

      {error && (
        <div style={{ marginTop: '1rem', color: 'var(--color-red)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} /> <span>{error}</span>
        </div>
      )}
      
      {success && (
        <div style={{ marginTop: '1rem', color: 'var(--color-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <CheckCircle size={18} /> <span>{success}</span>
        </div>
      )}
    </div>
  );
}
