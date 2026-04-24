import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';
import { Upload, FileSpreadsheet, Download, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface ImportRow {
  bina_adi: string;
  bina_adres: string;
  bina_sehir: string;
  bina_ilce: string;
  daire_no: string;
  daire_kat?: number;
  daire_oda_sayisi?: number;
  aylik_kira: number;
  ev_sahibi_ad: string;
  ev_sahibi_email: string;
  ev_sahibi_telefon?: string;
  ev_sahibi_kullanici_adi: string;
  ev_sahibi_sifre: string;
  kira_baslangic: string;
  kira_bitis?: string;
  kiracı_ad?: string;
  kiraci_ad?: string;
  kiraci_email?: string;
  kiraci_telefon?: string;
  kiraci_kullanici_adi?: string;
  kiraci_sifre?: string;
}

interface ImportResult {
  success: boolean;
  row: number;
  message: string;
  data?: any;
}

const TEMPLATE_HEADERS = [
  'bina_adi', 'bina_adres', 'bina_sehir', 'bina_ilce',
  'daire_no', 'daire_kat', 'daire_oda_sayisi', 'aylik_kira',
  'ev_sahibi_ad', 'ev_sahibi_email', 'ev_sahibi_telefon',
  'ev_sahibi_kullanici_adi', 'ev_sahibi_sifre',
  'kira_baslangic', 'kira_bitis',
  'kiraci_ad', 'kiraci_email', 'kiraci_telefon',
  'kiraci_kullanici_adi', 'kiraci_sifre',
];

const TEMPLATE_EXAMPLE = [
  'Akasya Apartmanı', 'Atatürk Cad. No:5', 'İstanbul', 'Kadıköy',
  '3', '1', '2', '8000',
  'Ahmet Yılmaz', 'ahmet@ornek.com', '5551234567',
  'ahmetyilmaz', 'sifre123',
  '2024-01-01', '',
  'Mehmet Kaya', 'mehmet@ornek.com', '5559876543',
  'mehmetkaya', 'sifre456',
];

function downloadTemplate() {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, TEMPLATE_EXAMPLE]);

  // Set column widths
  ws['!cols'] = TEMPLATE_HEADERS.map(() => ({ wch: 22 }));

  XLSX.utils.book_append_sheet(wb, ws, 'Import');
  XLSX.writeFile(wb, 'import_sablonu.xlsx');
}

export default function ImportPage() {
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [results, setResults] = useState<ImportResult[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFileName(file.name);
    setResults([]);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array', cellDates: true });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<ImportRow>(ws, { defval: '' });
        setRows(json);
        toast.success(`${json.length} satır okundu`);
      } catch {
        toast.error('Excel dosyası okunamadı');
      }
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
  });

  const handleImport = async () => {
    if (rows.length === 0) return;

    setImporting(true);

    try {
      const response = await api.post('/admin/import', { rows });
      const data = response.data?.data;

      if (Array.isArray(data)) {
        setResults(data);
        const ok = data.filter((r: ImportResult) => r.success).length;
        const fail = data.filter((r: ImportResult) => !r.success).length;
        if (fail === 0) toast.success(`${ok} satır başarıyla içe aktarıldı`);
        else toast(`${ok} başarılı, ${fail} hatalı satır`, { icon: '⚠️' });
      } else {
        toast.success('İçe aktarma tamamlandı');
      }
    } catch (err: any) {
      const message = err.response?.data?.error?.message || 'İçe aktarma başarısız';
      toast.error(message);
      // Show row-level errors if available
      const errors = err.response?.data?.error?.details;
      if (Array.isArray(errors)) setResults(errors);
    } finally {
      setImporting(false);
    }
  };

  const successCount = results.filter((r) => r.success).length;
  const failCount = results.filter((r) => !r.success).length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Excel Import</h1>
        <p className="text-slate-500 mt-1">
          Tek bir Excel dosyasıyla bina, daire, ev sahibi ve kiracı verilerini toplu olarak içe aktarın
        </p>
      </div>

      {/* Format Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="text-blue-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-blue-900 mb-2">Format Bilgisi</p>
            <p className="text-sm text-blue-700 mb-3">
              Her satır = 1 daire kaydı. Aynı binaya/ev sahibine ait birden fazla daire için
              o bina/ev sahibi bilgilerini her satırda tekrarlayabilirsiniz.
            </p>
            <div className="flex flex-wrap gap-2 text-xs text-blue-700 font-mono">
              {TEMPLATE_HEADERS.map((h) => (
                <span key={h} className="bg-blue-100 px-2 py-0.5 rounded">{h}</span>
              ))}
            </div>
            <p className="text-xs text-blue-600 mt-2">
              * Kiracı alanları opsiyoneldir. Boş daire eklemek için kiraci_ sütunlarını boş bırakın.
            </p>
          </div>
        </div>
        <button
          onClick={downloadTemplate}
          className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <Download size={16} /> Şablon İndir (.xlsx)
        </button>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors mb-6 ${
          isDragActive
            ? 'border-blue-400 bg-blue-50'
            : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
        }`}
      >
        <input {...getInputProps()} />
        <FileSpreadsheet size={40} className="mx-auto mb-3 text-slate-400" />
        {isDragActive ? (
          <p className="text-blue-600 font-medium">Dosyayı bırakın...</p>
        ) : (
          <>
            <p className="font-medium text-slate-700">Excel dosyasını sürükleyin veya tıklayın</p>
            <p className="text-sm text-slate-400 mt-1">.xlsx veya .xls formatı</p>
          </>
        )}
      </div>

      {/* Preview */}
      {rows.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mb-6">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FileSpreadsheet size={18} className="text-green-600" />
              <span className="font-medium text-slate-900">{fileName}</span>
              <span className="text-sm text-slate-500">— {rows.length} satır</span>
            </div>
            <button
              onClick={handleImport}
              disabled={importing}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
            >
              <Upload size={16} />
              {importing ? 'İçe Aktarılıyor...' : 'İçe Aktar'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="text-left text-slate-500 px-3 py-2 font-medium">#</th>
                  {TEMPLATE_HEADERS.slice(0, 8).map((h) => (
                    <th key={h} className="text-left text-slate-500 px-3 py-2 font-medium whitespace-nowrap">{h}</th>
                  ))}
                  <th className="text-left text-slate-500 px-3 py-2 font-medium">...</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.slice(0, 10).map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                    {TEMPLATE_HEADERS.slice(0, 8).map((h) => (
                      <td key={h} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                        {String((row as any)[h] ?? '')}
                      </td>
                    ))}
                    <td className="px-3 py-2 text-slate-400">...</td>
                  </tr>
                ))}
                {rows.length > 10 && (
                  <tr>
                    <td colSpan={10} className="px-3 py-2 text-center text-slate-400">
                      +{rows.length - 10} satır daha
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-4 p-4 border-b border-slate-100">
            <span className="text-sm font-medium text-slate-700">Sonuçlar:</span>
            <span className="flex items-center gap-1 text-sm text-green-700">
              <CheckCircle size={14} /> {successCount} başarılı
            </span>
            {failCount > 0 && (
              <span className="flex items-center gap-1 text-sm text-red-700">
                <XCircle size={14} /> {failCount} hatalı
              </span>
            )}
          </div>
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {results.map((r, i) => (
              <div key={i} className={`flex items-start gap-3 px-4 py-3 ${r.success ? '' : 'bg-red-50'}`}>
                {r.success
                  ? <CheckCircle size={16} className="text-green-500 mt-0.5 shrink-0" />
                  : <XCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                }
                <div>
                  <span className="text-xs text-slate-500">Satır {r.row}: </span>
                  <span className={`text-sm ${r.success ? 'text-slate-700' : 'text-red-700'}`}>{r.message}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
