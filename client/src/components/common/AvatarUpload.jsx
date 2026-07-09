import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import uploadService from '../../services/uploadService';

const AvatarUpload = ({ currentAvatar, onUploadComplete }) => {
  const [uploading, setUploading] = useState(false);
  const [avatar, setAvatar] = useState(currentAvatar);
  const [preview, setPreview] = useState(null);

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];

    // Create preview
    setPreview(URL.createObjectURL(file));

    // Upload file
    setUploading(true);
    try {
      const response = await uploadService.uploadSingleImage(file);
      setAvatar(response.data.url);
      setPreview(null);

      if (onUploadComplete) {
        onUploadComplete(response.data);
      }

      toast.success('Avatar uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload avatar');
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxSize: 2 * 1024 * 1024, // 2MB
    multiple: false,
    disabled: uploading
  });

  const handleRemove = () => {
    setAvatar(null);
    if (onUploadComplete) {
      onUploadComplete(null);
    }
  };

  const displayImage = preview || avatar || '/images/default-avatar.png';

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Avatar Preview */}
      <div
        {...getRootProps()}
        className={`relative w-32 h-32 rounded-full overflow-hidden cursor-pointer group ${isDragActive ? 'ring-4 ring-green-500' : ''
          }`}
      >
        <input {...getInputProps()} />

        <img
          src={displayImage}
          alt="Avatar"
          className={`w-full h-full object-cover ${uploading ? 'opacity-50' : ''}`}
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          {uploading ? (
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          ) : (
            <Camera className="w-8 h-8 text-white" />
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="text-center">
        <p className="text-sm text-gray-600">
          {uploading ? 'Uploading...' : 'Click or drag to upload'}
        </p>
        <p className="text-xs text-gray-400">JPG, PNG, WEBP • Max 2MB</p>
      </div>

      {/* Remove Button */}
      {avatar && !uploading && (
        <button
          onClick={handleRemove}
          className="text-red-600 hover:text-red-700 text-sm flex items-center gap-1"
        >
          <X className="w-4 h-4" />
          Remove Avatar
        </button>
      )}
    </div>
  );
};

export default AvatarUpload;
