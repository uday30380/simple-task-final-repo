import React, { useState, useEffect } from 'react';
import { db, storage } from '../../utils/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { UploadIcon, TrashIcon } from '../Icons';

interface GalleryItem {
    id: string;
    imageUrl: string;
    caption?: string;
    createdAt: any;
    order?: number;
}

const GalleryManager: React.FC = () => {
    const [images, setImages] = useState<GalleryItem[]>([]);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    useEffect(() => {
        const q = query(collection(db, 'gallery'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setImages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GalleryItem)));
        });
        return () => unsubscribe();
    }, []);

    const handleUpload = async (files: FileList | null) => {
        if (!files || files.length === 0) return;
        setUploading(true);

        try {
            const promises = Array.from(files).map(async (file) => {
                const storageRef = ref(storage, `gallery/${Date.now()}_${file.name}`);
                const snapshot = await uploadBytes(storageRef, file);
                const url = await getDownloadURL(snapshot.ref);

                await addDoc(collection(db, 'gallery'), {
                    imageUrl: url,
                    caption: file.name.split('.')[0],
                    createdAt: serverTimestamp(),
                    order: 0 // Default order
                });
            });

            await Promise.all(promises);
        } catch (error) {
            console.error("Error uploading images:", error);
            alert("Failed to upload images.");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this image?")) return;
        try {
            await deleteDoc(doc(db, 'gallery', id));
            // Ideally delete from storage too, but requiring ref or extracting path from URL.
            // For now just deleting doc.
        } catch (error) {
            console.error("Error deleting image:", error);
        }
    };

    return (
        <div className="animate-fade-in space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Gallery Manager</h2>
                    <p className="text-slate-500">Manage your gallery images.</p>
                </div>
                <div className="bg-orange-50 text-orange-600 px-4 py-2 rounded-xl text-sm font-bold border border-orange-100 shadow-sm">
                    {images.length} Images
                </div>
            </div>

            {/* Upload Area */}
            <div
                className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center transition-all ${dragActive ? 'border-orange-500 bg-orange-50' : 'border-slate-200 bg-white hover:border-orange-300'}`}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    handleUpload(e.dataTransfer.files);
                }}
            >
                <div className={`p-4 rounded-full mb-4 ${uploading ? 'bg-orange-100 animate-pulse' : 'bg-slate-100'}`}>
                    {uploading ? (
                        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <UploadIcon size={32} className="text-slate-400" />
                    )}
                </div>
                <p className="text-slate-600 font-bold mb-2">
                    {uploading ? 'Uploading...' : 'Drag & drop images here'}
                </p>
                <p className="text-slate-400 text-xs mb-6">or click to browse</p>
                <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    id="file-upload"
                    onChange={(e) => handleUpload(e.target.files)}
                    disabled={uploading}
                />
                <label
                    htmlFor="file-upload"
                    className={`px-6 py-2 bg-slate-900 text-white rounded-xl font-bold text-sm cursor-pointer hover:bg-slate-800 transition-all ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
                >
                    Browse Files
                </label>
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {images.map(image => (
                    <div key={image.id} className="group relative aspect-square rounded-2xl overflow-hidden shadow-sm bg-slate-100">
                        <img
                            src={image.imageUrl}
                            alt={image.caption}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <button
                                onClick={() => handleDelete(image.id)}
                                className="p-2 bg-white text-red-500 rounded-full hover:bg-red-500 hover:text-white transition-all shadow-lg transform hover:scale-110"
                                title="Delete Image"
                            >
                                <TrashIcon size={18} />
                            </button>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                            <p className="text-white text-xs font-bold truncate">{image.caption}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default GalleryManager;
