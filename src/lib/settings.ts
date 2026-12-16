export interface ContactEmail {
    title: string;
    email: string;
}

export interface ContactPhone {
    title: string;
    phone: string;
}

export interface ContactAddress {
    title: string;
    address: string;
}

export interface SocialLinkItem {
    icon_class: string;
    url: string;
}

export interface FooterSectionLink {
    title: string;
    url: string;
}

export interface FooterSectionItem {
    title: string;
    links: FooterSectionLink[];
}

export interface DeveloperInfo {
    text: string;
    url: string;
}

export interface SiteSettings {
    website_name?: string | null;
    site_title?: string | null;
    site_motto?: string | null;
    footer_description?: string | null;
    branding?: {
        site_logo_white?: string | null;
        site_logo_black?: string | null;
        site_favicon?: string | null;
    };
    contact?: {
        emails?: ContactEmail[];
        phones?: ContactPhone[];
        addresses?: ContactAddress[];
    };
    social_links?: SocialLinkItem[];
    footer_sections?: FooterSectionItem[];
    copyright_text?: string | null;
    developer?: DeveloperInfo | null;
}

export interface SettingsApiResponse {
    success?: boolean;
    settings?: SiteSettings;
    data?: SiteSettings;
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
    const response = await fetch("/api/settings", {
        method: "GET",
        headers: {
            Accept: "application/json",
        },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch settings (${response.status})`);
    }

    const payload: SettingsApiResponse = await response.json();
    return payload.settings ?? payload.data ?? null;
}