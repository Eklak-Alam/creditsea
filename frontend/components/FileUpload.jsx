'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Upload, FileText, AlertCircle, CheckCircle2, Database, RefreshCw, FileSpreadsheet } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api';

export default function FileUpload() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (formData) => {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });
      return response.data;
    },
    onSuccess: (data) => {
      setFile(null);
      queryClient.invalidateQueries(['reports']);
      console.log('Upload successful:', data);
    },
    onError: (error) => {
      console.error('Upload failed:', error);
    },
  });

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      const isSupported = droppedFile.type.includes('xml') || 
                         droppedFile.type.includes('excel') ||
                         droppedFile.type.includes('spreadsheet') ||
                         droppedFile.name.toLowerCase().endsWith('.xml') ||
                         droppedFile.name.toLowerCase().endsWith('.xlsx') ||
                         droppedFile.name.toLowerCase().endsWith('.xls');
      
      if (isSupported) {
        setFile(droppedFile);
      } else {
        alert('Please select an XML or Excel file only.');
      }
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const isSupported = selectedFile.type.includes('xml') || 
                         selectedFile.type.includes('excel') ||
                         selectedFile.type.includes('spreadsheet') ||
                         selectedFile.name.toLowerCase().endsWith('.xml') ||
                         selectedFile.name.toLowerCase().endsWith('.xlsx') ||
                         selectedFile.name.toLowerCase().endsWith('.xls');
      
      if (isSupported) {
        setFile(selectedFile);
      } else {
        alert('Please select an XML or Excel file only.');
        e.target.value = '';
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('xmlFile', file);
    uploadMutation.mutate(formData);
  };

  const getFileIcon = () => {
    if (!file) return <Upload className="h-16 w-16 text-gray-400 mx-auto" />;
    
    const fileName = file.name.toLowerCase();
    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      return <FileSpreadsheet className="h-16 w-16 text-green-500 mx-auto" />;
    } else {
      return <FileText className="h-16 w-16 text-blue-500 mx-auto" />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Upload Credit Report</h2>
        <p className="text-gray-600">Upload Experian XML or Excel files for processing and analysis</p>
      </div>

      {/* Upload Area */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
            dragActive
              ? 'border-blue-500 bg-blue-50 scale-[1.02]'
              : 'border-gray-300 hover:border-gray-400 bg-gray-50'
          } ${uploadMutation.isLoading ? 'opacity-60' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".xml,.xlsx,.xls,text/xml,application/xml,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={uploadMutation.isLoading}
          />
          
          {file ? (
            <div className="space-y-4">
              {getFileIcon()}
              <div className="space-y-2">
                <p className="font-semibold text-gray-900 text-lg">{file.name}</p>
                <p className="text-sm text-gray-500">
                  Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <p className="text-xs text-gray-400">
                  {file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.xls') 
                    ? 'Excel file ready to process' 
                    : 'XML file ready to process'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
                disabled={uploadMutation.isLoading}
              >
                Remove File
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <Upload className="h-16 w-16 text-gray-400 mx-auto" />
              <div className="space-y-2">
                <p className="font-semibold text-gray-900 text-lg">
                  Drag & Drop your file
                </p>
                <p className="text-gray-500">
                  or <span className="text-blue-600 font-medium">browse files</span>
                </p>
              </div>
              <div className="text-xs text-gray-400 space-y-1">
                <p>Maximum file size: 10MB</p>
                <p>Supported formats: XML or Excel files</p>
              </div>
            </div>
          )}
        </div>

        {/* Upload Button */}
        <button
          type="submit"
          disabled={!file || uploadMutation.isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-lg"
        >
          {uploadMutation.isLoading ? (
            <>
              <RefreshCw className="h-5 w-5 animate-spin" />
              <span>Processing File...</span>
            </>
          ) : (
            <>
              <Database className="h-5 w-5" />
              <span>Process Credit Report</span>
            </>
          )}
        </button>
      </form>

      {/* Status Messages */}
      {uploadMutation.isError && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 animate-in fade-in">
          <div className="flex items-center space-x-2 text-red-800 mb-2">
            <AlertCircle className="h-5 w-5" />
            <span className="font-semibold">Upload Failed</span>
          </div>
          <p className="text-sm text-red-700">
            {uploadMutation.error.response?.data?.error || 
             uploadMutation.error.response?.data?.details || 
             'An unexpected error occurred during upload'}
          </p>
          {uploadMutation.error.response?.data?.suggestion && (
            <p className="text-sm text-red-600 mt-1">
              💡 {uploadMutation.error.response.data.suggestion}
            </p>
          )}
        </div>
      )}

      {uploadMutation.isSuccess && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 animate-in fade-in">
          <div className="flex items-center space-x-2 text-green-800 mb-2">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-semibold">Successfully Processed!</span>
          </div>
          <p className="text-sm text-green-700">
            {uploadMutation.data.message}
          </p>
          {uploadMutation.data.recordsProcessed && (
            <p className="text-sm text-green-600 mt-1">
              📊 Processed {uploadMutation.data.recordsProcessed} records
            </p>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <FileText className="h-5 w-5 text-blue-600" />
          <span>Upload Instructions</span>
        </h3>
        <ul className="text-sm text-gray-600 space-y-3">
          <li className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <span>Upload XML files from Experian or Excel files with credit data</span>
          </li>
          <li className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <span>Excel files should have columns like PAN, Name, Credit Score, etc.</span>
          </li>
          <li className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <span>File size should not exceed 10MB</span>
          </li>
          <li className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <span>Supported formats: .xml, .xlsx, .xls</span>
          </li>
        </ul>
      </div>
    </div>
  );
}