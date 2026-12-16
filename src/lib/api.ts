// src/lib/api.ts

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';

    try {
        const response = await fetch(`${baseUrl}${endpoint}`, {
            ...options,
            headers,
            credentials: 'include',
        });

        // ✅ চেক করুন রেসপন্সটি JSON কিনা
        const contentType = response.headers.get('content-type');

        if (!contentType || !contentType.includes('application/json')) {
            // JSON না হলে, টেক্সট হিসেবে পড়ুন এবং সুন্দর এরর দিন
            const text = await response.text();
            console.error(`API returned non-JSON response from ${endpoint}:`, text.substring(0, 200));
            throw new Error(
                `The server returned a non-JSON response (${response.status}). Please check the API URL or backend configuration.`
            );
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || `Request failed with status ${response.status}`);
        }

        return data;

    } catch (error: unknown) {
        // নেটওয়ার্ক এরর বা অন্যান্য সমস্যা ক্যাচ করুন
        if (error instanceof Error && error.name === 'TypeError' && error.message.includes('fetch')) {
            throw new Error('Network error. Please check your internet connection and API URL.');
        }
        throw error;
    }
};