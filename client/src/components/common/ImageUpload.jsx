import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import uploadService from '../../services/uploadService';

const ImageUpload = ({
  onUploadComplete,
  maxFiles = 5,
  uploadType = 'product', // 'product', 'avatar', 'review'
  existingImages = []
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState(existingImages);
  const [previews, setPreviews] = useState([]);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    // Validate file count
    if (uploadedImages.length + acceptedFiles.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} images allowed`);
      return;
    }

    // Create previews
    const newPreviews = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));
    setPreviews(prev => [...prev, ...newPreviews]);

    // Upload files
    setUploading(true);
    try {
      let response;

      // Use unified upload methods
      if (acceptedFiles.length === 1) {
        response = await uploadService.uploadSingleImage(acceptedFiles[0], uploadType);
      } else {
        response = await uploadService.uploadMultipleImages(acceptedFiles, uploadType);
      }

      const newImages = Array.isArray(response.data) ? response.data : [response.data];
      const updatedImages = [...uploadedImages, ...newImages];

      setUploadedImages(updatedImages);
      setPreviews([]);

      if (onUploadComplete) {
        onUploadComplete(updatedImages);
      }

      toast.success('Images uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload images');
      setPreviews([]);
    } finally {
      setUploading(false);
    }
  }, [uploadedImages, maxFiles, uploadType, onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxSize: uploadType === 'avatar' ? 2 * 1024 * 1024 : 5 * 1024 * 1024, // 2MB for avatar, 5MB for others
    multiple: uploadType !== 'avatar',
    disabled: uploading || uploadedImages.length >= maxFiles
  });

  const handleRemove = async (index) => {
    const imageToRemove = uploadedImages[index];

    try {
      await uploadService.deleteImage(imageToRemove.publicId);
      const updatedImages = uploadedImages.filter((_, i) => i !== index);
      setUploadedImages(updatedImages);

      if (onUploadComplete) {
        onUploadComplete(updatedImages);
      }

      toast.success('Image removed');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to remove image');
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {uploadedImages.length < maxFiles && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragActive
            ? 'border-green-700 bg-green-50'
            : 'border-gray-300 hover:border-green-500'
            } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <input {...getInputProps()} />

          <div className="flex flex-col items-center gap-2">
            {uploading ? (
              <>
                <Loader2 className="w-12 h-12 text-green-700 animate-spin" />
                <p className="text-gray-600">Uploading...</p>
              </>
            ) : (
              <>
                <Upload className="w-12 h-12 text-gray-400" />
                <p className="text-gray-700 font-medium">
                  {isDragActive ? 'Drop images here' : 'Drag & drop images here'}
                </p>
                <p className="text-sm text-gray-500">
                  or click to browse ({maxFiles - uploadedImages.length} remaining)
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  JPG, PNG, WEBP • Max {uploadType === 'avatar' ? '2' : '5'}MB
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Preview Uploading Images */}
      {previews.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {previews.map((item, index) => (
            <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
              <img
                src={item.preview}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover opacity-50"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-green-700 animate-spin" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Uploaded Images */}
      {uploadedImages.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {uploadedImages.map((image, index) => (
            <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group">
              <img
                src={image.url}
                alt={`Uploaded ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => handleRemove(index)}
                className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {uploadedImages.length === 0 && previews.length === 0 && !uploading && (
        <div className="text-center py-4 text-gray-500">
          <ImageIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No images uploaded yet</p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
