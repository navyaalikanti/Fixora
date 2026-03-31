import { missingSupabaseConfig, supabase, supabaseBucket } from '../supabase';

const buildStoragePath = (file, folder) => {
    const safeName = file.name.replace(/\s+/g, '-').toLowerCase();
    return `${folder}/${Date.now()}-${safeName}`;
};

// Upload the file to Supabase Storage and return the public download URL.
export const uploadImage = async (file, folder = 'issues') => {
    if (!file) {
        return '';
    }

    if (!supabase || missingSupabaseConfig.length > 0) {
        throw new Error(
            `Supabase is not configured. Add these variables to client/.env: ${missingSupabaseConfig.join(', ')}`
        );
    }

    const storagePath = buildStoragePath(file, folder);
    const { data: uploadData, error: uploadError } = await supabase.storage
        .from(supabaseBucket)
        .upload(storagePath, file, {
            contentType: file.type,
            upsert: false,
        });

    if (uploadError) {
        throw new Error(uploadError.message || 'Failed to upload image to Supabase Storage');
    }

    const uploadedPath = uploadData?.path || storagePath;
    const { data: publicUrlData } = supabase.storage.from(supabaseBucket).getPublicUrl(uploadedPath);

    return publicUrlData.publicUrl;
};
