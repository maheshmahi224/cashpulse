import { useState } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const UploadPage = () => {
    const [uploadStatus, setUploadStatus] = useState({});
    const [loading, setLoading] = useState(false);

    const handleUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setLoading(true);
        try {
            await api.post(`/upload/${type}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUploadStatus(prev => ({ ...prev, [type]: 'success' }));
        } catch (error) {
            console.error(error);
            setUploadStatus(prev => ({ ...prev, [type]: 'error' }));
        }
        setLoading(false);
    };

    return (
        <div style={{ minHeight: '100vh', paddingBottom: '2rem' }}>
            <Navbar />
            <div className="container" style={{ marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ marginBottom: '0.5rem' }}>Upload Financial Data</h2>
                        <p style={{ color: '#94a3b8' }}>
                            Upload your daily Excel/CSV exports to update the forecast.
                        </p>
                    </div>
                    <a href="/sample_data.xlsx" download className="btn btn-outline" style={{ fontSize: '0.875rem' }}>
                        <FileSpreadsheet size={16} style={{ marginRight: '0.5rem' }} /> Download Sample Template
                    </a>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    <UploadCard
                        title="Sales Data"
                        desc="Daily sales from POS with payment types"
                        type="sales"
                        status={uploadStatus.sales}
                        onUpload={handleUpload}
                    />
                    <UploadCard
                        title="Expenses"
                        desc="Rent, salaries, and other operational costs"
                        type="expenses"
                        status={uploadStatus.expenses}
                        onUpload={handleUpload}
                    />
                    <UploadCard
                        title="Inventory"
                        desc="Stock items and reorder costs"
                        type="inventory"
                        status={uploadStatus.inventory}
                        onUpload={handleUpload}
                    />
                    <UploadCard
                        title="Receivables"
                        desc="Pending payments from customers"
                        type="receivables"
                        status={uploadStatus.receivables}
                        onUpload={handleUpload}
                    />
                </div>

                {loading && (
                    <div style={{ marginTop: '2rem', textAlign: 'center', color: '#1a73e8' }}>
                        Processing files...
                    </div>
                )}
            </div>
        </div>
    );
};

const UploadCard = ({ title, desc, type, status, onUpload }) => (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{
                padding: '0.75rem',
                background: '#e8f0fe',
                borderRadius: '0.5rem',
                color: '#1a73e8'
            }}>
                <FileSpreadsheet size={24} />
            </div>
            {status === 'success' && <CheckCircle size={20} color="#1e8e3e" />}
            {status === 'error' && <AlertCircle size={20} color="#d93025" />}
        </div>

        <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: '#202124' }}>{title}</h3>
            <p style={{ fontSize: '0.875rem', color: '#5f6368' }}>{desc}</p>
        </div>

        <label style={{ cursor: 'pointer', marginTop: 'auto' }}>
            <input
                type="file"
                accept=".csv, .xlsx, .xls"
                onChange={(e) => onUpload(e, type)}
                style={{ display: 'none' }}
            />
            <div style={{
                border: '1px dashed #dadce0',
                padding: '1rem',
                borderRadius: '0.5rem',
                textAlign: 'center',
                color: '#5f6368',
                fontSize: '0.875rem',
                transition: 'all 0.2s'
            }}
                onMouseOver={e => e.currentTarget.style.borderColor = '#1a73e8'}
                onMouseOut={e => e.currentTarget.style.borderColor = '#dadce0'}
            >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <UploadCloud size={16} /> Upload File
                </div>
            </div>
        </label>
    </div>
);

export default UploadPage;
