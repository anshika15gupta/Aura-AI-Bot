import React, { useCallback, useRef } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

// More permissive allowed types
const ALLOWED_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.gif', '.webp',
  '.pdf', '.txt', '.csv', '.doc', '.docx',
  '.json', '.js', '.ts', '.py', '.md'
];

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size
    if (file.size > MAX_SIZE) {
      alert('File too large. Maximum size is 10MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // We rely more on the 'accept' attribute for the dialog, 
    // but we can still check the extension here if needed.
    // For now, we'll allow most common files to be more permissive.
    
    onFileSelect(file);
    
    // Clear the input so the same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [onFileSelect]);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileChange}
        accept={ALLOWED_EXTENSIONS.join(',')}
        disabled={disabled}
      />
      <button
        type="button"
        className="tool-btn"
        onClick={handleButtonClick}
        disabled={disabled}
        title="Attach file"
      >
        📎
      </button>
    </>
  );
};

export default FileUpload;
