'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import DatePicker from './components/DatePicker';
import {
  Printer,
  Plus,
  Trash2,
  FileText,
  Receipt,
  History,
  Save,
  ArrowRightLeft,
  Building2,
  X,
  RotateCcw,
  Pencil,
  Download,
  Share2,
  Menu,
} from 'lucide-react';

const PRESET_ITEMS = [
  { name: 'UNI PLUS 5 LENS SOLAR CAMERA', rate: 14000 },
  { name: '64GB CP PLUS MEMORY CARD', rate: 1500 },
  { name: 'AOV 2 LENS SOLAR CAMERA', rate: 8500 },
  { name: '128GB MEMORY CARD', rate: 2200 },
  { name: 'INSTALLATION & CABLING', rate: 1500 },
];

const DEFAULT_COMPANY = {
  name: 'TN29 COMPUTERS',
  tagline: 'CCTV SALES & SERVICES',
  refCode: 'A1',
  addressLine1: '#1-2ND FLOOR, NEAR FOUR ROAD, VELLICHANDI MAIN ROAD',
  addressLine2: 'MARANDAHALLI-636806',
  phone: '6374904387',
  accountName: 'M.BARATH',
  accountNo: '155601516275',
  ifsc: 'ICIC0001556',
  bank: 'ICICI BANK',
  branch: 'HOSUR',
  gpay: '9865753874',
  phonepe: '9865753874',
  gstNo: '',
};

const DEFAULT_TERMS = [
  'Above price for cash and carry only 70% Advance payment.',
  'Estimate Validity only 5 day.',
  'Transport Charges Extra as per your Location.',
  'Price May Diff Kindly Confirm Before Bill.',
];

const getTodayISO = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${yyyy}-${mm}-${dd}`;
};

const formatDisplayDate = (isoDate) => {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return isoDate;
};

const INITIAL_DOC = {
  id: '',
  type: 'quotation', // 'quotation' | 'bill'
  docNo: '1',
  date: getTodayISO(),
  customerName: '',
  customerAddress: '',
  customerPhone: '',
  customerGst: '',
  warrantyText: '1 YEAR WARRANTY',
  discount: 0,
  transport: 0,
  showAdvance: false,
  items: [
    { id: 1, name: 'UNI PLUS 5 LENS SOLAR CAMERA', qty: 1, rate: 14000 },
    { id: 2, name: '64GB CP PLUS MEMORY CARD', qty: 1, rate: 1500 },
  ],
  terms: DEFAULT_TERMS,
};

export default function App() {
  const [doc, setDoc] = useState(INITIAL_DOC);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [company, setCompany] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_COMPANY;
    const saved = localStorage.getItem('tn29_company');
    return saved ? JSON.parse(saved) : DEFAULT_COMPANY;
  });
  const [history, setHistory] = useState(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('tn29_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const audio = new Audio('/welcome.mp3');
    let played = false;

    const tryPlay = () => {
      if (played) return;
      audio
        .play()
        .then(() => {
          played = true;
          window.removeEventListener('pointerdown', tryPlay);
          window.removeEventListener('keydown', tryPlay);
        })
        .catch(() => {
          // Browser blocked autoplay; will play on first user interaction
        });
    };

    tryPlay();
    window.addEventListener('pointerdown', tryPlay, { once: true });
    window.addEventListener('keydown', tryPlay, { once: true });

    return () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
      audio.pause();
    };
  }, []);
  const [showHistory, setShowHistory] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errorPopup, setErrorPopup] = useState('');
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    localStorage.setItem('tn29_company', JSON.stringify(company));
  }, [company]);

  useEffect(() => {
    localStorage.setItem('tn29_history', JSON.stringify(history));
  }, [history]);

  const notify = (msg) => {
    toast.success(msg);
  };

  const subtotal = useMemo(
    () =>
      doc.items.reduce(
        (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
        0
      ),
    [doc.items]
  );

  const grandTotal = useMemo(() => {
    const disc = Number(doc.discount) || 0;
    const trans = Number(doc.transport) || 0;
    return Math.max(0, subtotal - disc + trans);
  }, [subtotal, doc.discount, doc.transport]);

  const advanceAmount = useMemo(() => Math.round(grandTotal * 0.7), [grandTotal]);

  const updateItem = (id, field, value) => {
    setDoc((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addItem = (preset = null) => {
    const newItem = {
      id: Date.now() + Math.random(),
      name: preset ? preset.name : '',
      qty: 1,
      rate: preset ? preset.rate : 0,
    };
    setDoc((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeItem = (id) => {
    setDoc((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleSave = () => {
    if (!doc.customerName.trim() || !doc.customerAddress.trim()) {
      setErrorPopup('Please fill the customer details first, then try to save!');
      return;
    }
    const entry = {
      ...doc,
      id: doc.id || `${doc.type}-${doc.docNo}-${Date.now()}`,
      savedAt: new Date().toLocaleString(),
      total: grandTotal,
    };
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.id !== entry.id);
      return [entry, ...filtered];
    });
    setDoc(entry);
    notify(`${doc.type === 'quotation' ? 'Quotation' : 'Bill'} #${doc.docNo} saved!`);
  };

  const handleNew = () => {
    const nextNo = String((parseInt(doc.docNo, 10) || 1) + 1);
    setDoc({
      ...INITIAL_DOC,
      id: '',
      type: doc.type,
      docNo: nextNo,
      date: getTodayISO(),
      customerName: '',
      customerAddress: '',
      customerPhone: '',
      items: [{ id: Date.now(), name: '', qty: 1, rate: 0 }],
    });
    notify('Started new document');
  };

  const convertToBill = () => {
    setDoc((prev) => ({
      ...prev,
      type: prev.type === 'quotation' ? 'bill' : 'quotation',
    }));
    notify(
      doc.type === 'quotation' ? 'Converted to Bill!' : 'Switched to Quotation!'
    );
  };

  const handlePrint = () => {
    if (!doc.customerName.trim()) {
      setErrorPopup('Please enter Customer Name before printing!');
      return;
    }
    if (!doc.customerAddress.trim()) {
      setErrorPopup('Please enter Location / Address before printing!');
      return;
    }
    if (!doc.id) {
      setErrorPopup('Please save the document first before printing!');
      return;
    }
    window.print();
  };

  const getFileName = () => {
    const label = doc.type === 'quotation' ? 'Quotation' : 'Bill';
    const cust = (doc.customerName || 'Customer').trim().replace(/\s+/g, '_');
    return `TN29_${label}_${doc.docNo}_${cust}.pdf`;
  };

  const createPdfBlob = async () => {
    const element = document.getElementById('a4-sheet-capture');
    if (!element) return null;
    const html2canvas = (await import('html2canvas')).default;
    const { jsPDF } = await import('jspdf');

    const noPrintEls = element.querySelectorAll('.no-print');
    noPrintEls.forEach((el) => (el.style.visibility = 'hidden'));

    const prevBorder = element.style.border;
    const prevRadius = element.style.borderRadius;
    element.style.border = 'none';
    element.style.borderRadius = '0';

    // Prevent rows, summary, footer, and signature from being sliced across A4 page breaks
    const rect = element.getBoundingClientRect();
    const pageHeightPx = (rect.width * 297) / 210;
    const breakables = element.querySelectorAll(
      '.sheet-table tbody tr, .summary-grid, .sheet-footer, .signature-row'
    );
    const adjusted = [];
    breakables.forEach((el) => {
      const elRect = el.getBoundingClientRect();
      const top = elRect.top - rect.top;
      const bottom = elRect.bottom - rect.top;
      const startPage = Math.floor(top / pageHeightPx);
      const endPage = Math.floor((bottom - 2) / pageHeightPx);
      if (endPage > startPage) {
        const pushDown = (startPage + 1) * pageHeightPx - top + 16;
        adjusted.push({ el, prevMargin: el.style.marginTop });
        el.style.marginTop = `${pushDown}px`;
      }
    });

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    });

    adjusted.forEach(({ el, prevMargin }) => {
      el.style.marginTop = prevMargin;
    });
    element.style.border = prevBorder;
    element.style.borderRadius = prevRadius;
    noPrintEls.forEach((el) => (el.style.visibility = ''));

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = pdfHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 2) {
      position -= pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;
    }

    return pdf.output('blob');
  };

  const handleDownloadPdf = async () => {
    try {
      setIsExporting(true);
      const blob = await createPdfBlob();
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = getFileName();
      a.click();
      URL.revokeObjectURL(url);
      notify('PDF downloaded!');
    } catch (err) {
      console.error(err);
      notify('Failed to generate PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareWhatsApp = async () => {
    try {
      setIsExporting(true);
      const blob = await createPdfBlob();
      const fileName = getFileName();

      if (blob && navigator.canShare && navigator.share) {
        const file = new File([blob], fileName, { type: 'application/pdf' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${company.name} - ${doc.type.toUpperCase()} #${doc.docNo}`,
            text: `Please find attached ${doc.type} #${doc.docNo} from ${company.name}. Total: ₹${grandTotal.toLocaleString('en-IN')}`,
            files: [file],
          });
          return;
        }
      }

      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
      }

      const itemsText = doc.items
        .filter((i) => i.name.trim())
        .map(
          (i, idx) =>
            `${idx + 1}. ${i.name} (${i.qty} x ₹${Number(i.rate || 0).toLocaleString('en-IN')})`
        )
        .join('\n');

      const message = `*${company.name}* (${company.tagline})\n*${
        doc.type === 'quotation' ? 'QUOTATION' : 'BILL'
      } #${doc.docNo}* | Date: ${doc.date}\nCustomer: ${
        doc.customerName || 'Customer'
      }\n\n${itemsText}\n\n*Total: ₹${grandTotal.toLocaleString(
        'en-IN'
      )}*\n\n(PDF downloaded — please attach it in WhatsApp)`;

      const cleanPhone = (doc.customerPhone || '').replace(/\D/g, '');
      const waPhone =
        cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
      const waUrl = waPhone
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`
        : `https://wa.me/?text=${encodeURIComponent(message)}`;

      window.open(waUrl, '_blank');
      notify('PDF downloaded & WhatsApp opened!');
    } catch (err) {
      console.error(err);
      notify('Could not share on WhatsApp');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      {/* Top Bar */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">
            <img src="/logo.jpg" alt="TN29 Computers" />
          </div>
          <div>
            <h1 className="brand-title">{company.name}</h1>
            <p className="brand-sub">Quotation & Bill Generator</p>
          </div>
        </div>

        <button
          className="btn mobile-menu-btn"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <div className={`topbar-actions ${mobileMenuOpen ? 'open' : ''}`}>
          <div className="mode-switch">
            <button
              className={`mode-btn ${doc.type === 'quotation' ? 'active' : ''}`}
              onClick={() => setDoc((p) => ({ ...p, type: 'quotation' }))}
            >
              <FileText size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Quotation
            </button>
            <button
              className={`mode-btn ${doc.type === 'bill' ? 'active' : ''}`}
              onClick={() => setDoc((p) => ({ ...p, type: 'bill' }))}
            >
              <Receipt size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Bill / Invoice
            </button>
          </div>

          <div className="nav-divider" />

          <button className="btn" onClick={handleNew}>
            <RotateCcw size={15} />
            New
          </button>

          <button className="btn" onClick={handleSave}>
            <Save size={15} />
            Save
          </button>

          <button className="btn" onClick={() => setShowHistory(true)}>
            <History size={15} />
            History ({history.length})
          </button>

          <button className="btn" onClick={() => setShowCompanyModal(true)}>
            <Building2 size={15} />
            Shop Info
          </button>

          <div className="nav-divider" />

          <button
            className="btn btn-accent"
            onClick={handleDownloadPdf}
            disabled={isExporting}
          >
            <Download size={15} />
            {isExporting ? 'Generating...' : 'Download PDF'}
          </button>

          <button
            className="btn"
            style={{ background: '#16a34a', borderColor: '#16a34a', color: '#fff' }}
            onClick={handleShareWhatsApp}
            disabled={isExporting}
          >
            <Share2 size={15} />
            WhatsApp
          </button>

          <button className="btn btn-primary" onClick={handlePrint}>
            <Printer size={15} />
            Print
          </button>
        </div>
      </header>

      {errorPopup && (
        <div
          className="drawer-backdrop"
          style={{ zIndex: 75, alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setErrorPopup('')}
        >
          <div
            className="card"
            style={{ width: '90%', maxWidth: 380, padding: 20, margin: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700, color: '#dc2626' }}>
              Required Details Missing
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: 13.5, color: '#334155', lineHeight: 1.5 }}>
              {errorPopup}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" onClick={() => setErrorPopup('')}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer
        position="top-right"
        autoClose={2500}
        theme="colored"
        toastStyle={{
          background: 'linear-gradient(90deg, #dc2626 0%, #991b1b 65%, #0f172a 100%)',
          color: '#ffffff',
        }}
      />

      {/* Main Workspace */}
      <main className="workspace">
        {/* Left: Editor */}
        <section className="editor-panel">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                {doc.type === 'quotation' ? 'Quotation Details' : 'Bill Details'}
              </h2>
            </div>
            <div className="grid-2">
              <div className="field">
                <label>{doc.type === 'quotation' ? 'Quotation No' : 'Bill No'}</label>
                <input
                  value={doc.docNo}
                  onChange={(e) => setDoc({ ...doc, docNo: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Date</label>
                <DatePicker
                  value={doc.date}
                  onChange={(newDate) => setDoc({ ...doc, date: newDate })}
                />
              </div>
            </div>
            <div className="field">
              <label>
                Customer Name (Bill To) <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                required
                placeholder="Enter customer or company name"
                value={doc.customerName}
                onChange={(e) => setDoc({ ...doc, customerName: e.target.value })}
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>
                  Location / Address <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  required
                  placeholder="Enter city or address"
                  value={doc.customerAddress}
                  onChange={(e) => setDoc({ ...doc, customerAddress: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Customer Phone (Optional)</label>
                <input
                  placeholder="Enter 10-digit mobile number"
                  value={doc.customerPhone}
                  onChange={(e) => setDoc({ ...doc, customerPhone: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label>Customer GST No (Optional)</label>
              <input
                placeholder="Enter 15-digit GSTIN (optional)"
                value={doc.customerGst || ''}
                onChange={(e) => setDoc({ ...doc, customerGst: e.target.value })}
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Items &amp; Pricing</h2>
              <button className="btn btn-sm btn-accent" onClick={() => addItem()}>
                <Plus size={14} /> Add Item
              </button>
            </div>

            <div className="preset-bar">
              {PRESET_ITEMS.map((p) => (
                <button
                  key={p.name}
                  className="preset-chip"
                  onClick={() => addItem(p)}
                  title={`Add ${p.name} (₹${p.rate})`}
                >
                  + {p.name}
                </button>
              ))}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 64px 96px 32px',
                gap: 8,
                fontSize: 11,
                fontWeight: 700,
                color: '#64748b',
                marginBottom: 6,
                padding: '0 2px',
              }}
            >
              <span>ITEM &amp; DESCRIPTION</span>
              <span>QTY</span>
              <span>RATE (₹)</span>
              <span></span>
            </div>

            {doc.items.map((item) => (
              <div className="item-row" key={item.id}>
                <input
                  placeholder="Enter item name or description"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                />
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) => updateItem(item.id, 'qty', e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  value={item.rate}
                  onChange={(e) => updateItem(item.id, 'rate', e.target.value)}
                />
                <button
                  className="danger-btn"
                  onClick={() => removeItem(item.id)}
                  title="Remove item"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}

            <div className="grid-2" style={{ marginTop: 14 }}>
              <div className="field">
                <label>Warranty Note</label>
                <input
                  value={doc.warrantyText}
                  onChange={(e) => setDoc({ ...doc, warrantyText: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Transport Charges (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={doc.transport}
                  onChange={(e) => setDoc({ ...doc, transport: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field">
                <label>Discount (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={doc.discount}
                  onChange={(e) => setDoc({ ...doc, discount: e.target.value })}
                />
              </div>
              <div className="field" style={{ justifyContent: 'flex-end' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    marginTop: 18,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={doc.showAdvance}
                    onChange={(e) => setDoc({ ...doc, showAdvance: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  Show 70% Advance (₹{advanceAmount.toLocaleString('en-IN')})
                </label>
              </div>
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Terms &amp; Conditions</h2>
            </div>
            <div className="field">
              <textarea
                rows={4}
                value={doc.terms.join('\n')}
                onChange={(e) =>
                  setDoc({ ...doc, terms: e.target.value.split('\n') })
                }
              />
            </div>
          </div>
        </section>

        {/* Right: Live A4 Preview */}
        <section className="preview-wrapper">
          <div className="a4-sheet" id="a4-sheet-capture">
            <div className="sheet-watermark" aria-hidden="true">
              <div className="sheet-watermark-item">
                <div className="sheet-watermark-title">{company.name}</div>
                <div className="sheet-watermark-sub">{company.tagline}</div>
              </div>
              {doc.items.length > 10 && (
                <div className="sheet-watermark-item">
                  <div className="sheet-watermark-title">{company.name}</div>
                  <div className="sheet-watermark-sub">{company.tagline}</div>
                </div>
              )}
            </div>
            <div className="sheet-accent-bar" />
            <div className="sheet-body">
              <div className="sheet-header">
                <div className="sheet-brand">
                  <div className="sheet-logo">
                    <img src="/logo.jpg" alt="TN29 Computers" />
                  </div>
                  <div>
                    <h1 className="sheet-company">{company.name}</h1>
                    <p className="sheet-tagline">{company.tagline}</p>
                    <p className="sheet-address">
                      {company.addressLine1}
                      <br />
                      {company.addressLine2} • Cell: {company.phone}
                      {company.gstNo ? ` • GSTIN: ${company.gstNo}` : ''}
                    </p>
                  </div>
                </div>

                <div className="sheet-meta-right">
                  <div className="sheet-doc-badge">
                    {doc.type === 'quotation' ? 'Quotation' : 'Tax / Cash Bill'}
                  </div>
                  <p className="sheet-meta-line">
                    No: <strong>#{doc.docNo}</strong>
                  </p>
                  <p className="sheet-meta-line">
                    Date: <strong>{formatDisplayDate(doc.date)}</strong>
                  </p>
                </div>
              </div>

              <div className="bill-to-card">
                <div>
                  <p className="bill-to-label">Bill To</p>
                  <p className="customer-name">{doc.customerName || 'CUSTOMER NAME'}</p>
                  <p className="customer-sub">{doc.customerAddress || 'LOCATION'}</p>
                  {doc.customerPhone && (
                    <p className="customer-sub">Ph: {doc.customerPhone}</p>
                  )}
                  {doc.customerGst && (
                    <p className="customer-sub">GSTIN: {doc.customerGst}</p>
                  )}
                </div>
                {doc.warrantyText && (
                  <div className="warranty-pill">{doc.warrantyText}</div>
                )}
              </div>

              <table className="sheet-table">
                <thead>
                  <tr>
                    <th className="center" style={{ width: 52 }}>
                      #
                    </th>
                    <th>Item &amp; Description</th>
                    <th className="center" style={{ width: 64 }}>
                      Qty
                    </th>
                    <th className="num" style={{ width: 115 }}>
                      Rate
                    </th>
                    <th className="num" style={{ width: 125 }}>
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {doc.items.map((item, idx) => {
                    const amount = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                    return (
                      <tr key={item.id}>
                        <td className="center">{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{item.name || '—'}</td>
                        <td className="center">{item.qty}</td>
                        <td className="num">
                          ₹{Number(item.rate || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="num" style={{ fontWeight: 600 }}>
                          ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="summary-grid">
                <div className="terms-section" style={{ marginBottom: 0 }}>
                  <p className="terms-title">Terms &amp; Conditions</p>
                  <ul className="terms-list">
                    {doc.terms
                      .filter((t) => t.trim())
                      .map((term, i) => (
                        <li key={i}>{term}</li>
                      ))}
                  </ul>
                </div>

                <div className="totals-box">
                  <div className="totals-row">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  {Number(doc.transport) > 0 && (
                    <div className="totals-row">
                      <span>Transport</span>
                      <span>₹{Number(doc.transport).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  {Number(doc.discount) > 0 && (
                    <div className="totals-row">
                      <span>Discount</span>
                      <span>-₹{Number(doc.discount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}
                  <div className="totals-row grand">
                    <span>TOTAL</span>
                    <span>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  {doc.showAdvance && (
                    <div className="totals-row advance">
                      <span>70% Advance</span>
                      <span>₹{advanceAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="sheet-footer">
                <div className="footer-card">
                  <button
                    className="footer-edit-btn no-print"
                    onClick={() => setShowCompanyModal(true)}
                    title="Edit Account Details"
                  >
                    <Pencil size={11} /> Edit
                  </button>
                  <p className="footer-heading">Account Details</p>
                  <p className="footer-text">
                    {company.accountName}
                    <br />
                    ACC NO: {company.accountNo}
                    <br />
                    IFSC: {company.ifsc}
                    <br />
                    {company.bank} • {company.branch}
                  </p>
                </div>
                <div className="footer-card" style={{ textAlign: 'right' }}>
                  <button
                    className="footer-edit-btn no-print"
                    style={{ right: 'auto', left: 10 }}
                    onClick={() => setShowCompanyModal(true)}
                    title="Edit Online Payment"
                  >
                    <Pencil size={11} /> Edit
                  </button>
                  <p className="footer-heading">Online Payment</p>
                  <p className="footer-text">
                    GPAY: {company.gpay}
                    <br />
                    PHONEPAY: {company.phonepe}
                  </p>
                </div>
              </div>

              <div className="signature-row">
                <div className="sign-box">
                  <p className="sign-for">For {company.name}</p>
                  <div className="sign-line">Authorised Signatory</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* History Drawer */}
      {showHistory && (
        <div className="drawer-backdrop" onClick={() => setShowHistory(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h2 className="card-title">Saved Quotations &amp; Bills</h2>
              <button className="btn btn-icon" onClick={() => setShowHistory(false)}>
                <X size={16} />
              </button>
            </div>
            {history.length === 0 ? (
              <div className="history-empty">
                <div className="history-empty-icon">
                  <FileText size={30} />
                </div>
                <p style={{ margin: '0 0 6px', fontWeight: 700, fontSize: 15, color: '#0f172a' }}>
                  No saved documents yet
                </p>
                <p style={{ margin: 0, color: '#64748b', fontSize: 13, maxWidth: 240, lineHeight: 1.5 }}>
                  Click <strong>Save</strong> to store a quotation or bill here.
                </p>
              </div>
            ) : (
              history.map((h) => (
                <div
                  className="history-item"
                  key={h.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    let normalizedDate = h.date || getTodayISO();
                    const parts = normalizedDate.split('-');
                    if (parts.length === 3 && parts[2].length === 4) {
                      normalizedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
                    }
                    setDoc({ ...h, date: normalizedDate });
                    setShowHistory(false);
                    notify(`Loaded #${h.docNo} — ${h.customerName || 'Unnamed'}`);
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                      #{h.docNo} — {h.customerName || 'Unnamed'} ({h.type.toUpperCase()})
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      {formatDisplayDate(h.date)} • ₹{Number(h.total || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <button
                    className="danger-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget(h);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
          {deleteTarget && (
            <div
              className="drawer-backdrop"
              style={{ zIndex: 70, alignItems: 'center', justifyContent: 'center' }}
              onClick={() => setDeleteTarget(null)}
            >
              <div
                className="card"
                style={{ width: '90%', maxWidth: 360, padding: 20, margin: 'auto' }}
                onClick={(e) => e.stopPropagation()}
              >
                <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700 }}>
                  Are you sure to delete?
                </h3>
                <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>
                  #{deleteTarget.docNo} — {deleteTarget.customerName || 'Unnamed'} ({deleteTarget.type.toUpperCase()})
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button className="btn" onClick={() => setDeleteTarget(null)}>
                    No
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setHistory((prev) => prev.filter((item) => item.id !== deleteTarget.id));
                      notify(`Deleted #${deleteTarget.docNo} — ${deleteTarget.customerName || 'Unnamed'}`);
                      setDeleteTarget(null);
                    }}
                  >
                    Yes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Shop Info Modal */}
      {showCompanyModal && (
        <div className="drawer-backdrop" onClick={() => setShowCompanyModal(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h2 className="card-title">Shop &amp; Bank Details</h2>
              <button
                className="btn btn-icon"
                onClick={() => setShowCompanyModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="field">
              <label>Shop Name</label>
              <input
                value={company.name}
                onChange={(e) => setCompany({ ...company, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Tagline</label>
              <input
                value={company.tagline}
                onChange={(e) => setCompany({ ...company, tagline: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Address Line 1</label>
              <input
                value={company.addressLine1}
                onChange={(e) => setCompany({ ...company, addressLine1: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Address Line 2</label>
              <input
                value={company.addressLine2}
                onChange={(e) => setCompany({ ...company, addressLine2: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Cell / Phone</label>
              <input
                value={company.phone}
                onChange={(e) => setCompany({ ...company, phone: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Shop GST No (Optional)</label>
              <input
                placeholder="e.g. 33ABCDE1234F1Z5"
                value={company.gstNo || ''}
                onChange={(e) => setCompany({ ...company, gstNo: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Account Holder Name</label>
              <input
                value={company.accountName}
                onChange={(e) => setCompany({ ...company, accountName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Account Number</label>
              <input
                value={company.accountNo}
                onChange={(e) => setCompany({ ...company, accountNo: e.target.value })}
              />
            </div>
            <div className="field">
              <label>IFSC Code</label>
              <input
                value={company.ifsc}
                onChange={(e) => setCompany({ ...company, ifsc: e.target.value })}
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Bank</label>
                <input
                  value={company.bank}
                  onChange={(e) => setCompany({ ...company, bank: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Branch</label>
                <input
                  value={company.branch}
                  onChange={(e) => setCompany({ ...company, branch: e.target.value })}
                />
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label>GPay</label>
                <input
                  value={company.gpay}
                  onChange={(e) => setCompany({ ...company, gpay: e.target.value })}
                />
              </div>
              <div className="field">
                <label>PhonePe</label>
                <input
                  value={company.phonepe}
                  onChange={(e) => setCompany({ ...company, phonepe: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
