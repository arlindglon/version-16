import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';
import { CONFIG } from '@/lib/config';

/**
 * Public API for app configuration
 * Returns branding values + subscription plan info for frontend use
 * Values come from .env → can be overridden by app_config DB table
 */
export async function GET() {
  try {
    // Fetch config keys from database (overrides .env defaults)
    const { data, error } = await supabase
      .from('app_config')
      .select('key, value')
      .in('key', [
        'app_name', 'app_version', 'app_edition', 'release_year',
        'production_domain', 'production_label', 'developer_name', 'developer_url'
      ]);

    // Build config object with .env defaults
    const config = {
      appName: CONFIG.app.name,
      appVersion: CONFIG.app.version,
      appEdition: CONFIG.app.edition,
      releaseYear: CONFIG.app.releaseYear,
      productionLabel: CONFIG.app.productionLabel,
      developer: CONFIG.app.developer,
      developerUrl: CONFIG.app.developerUrl,
      productionDomain: CONFIG.app.productionDomain,
    };

    // Override with database values if available
    if (data && !error) {
      data.forEach(item => {
        if (item.key === 'app_name') config.appName = item.value;
        if (item.key === 'app_version') config.appVersion = item.value;
        if (item.key === 'app_edition') config.appEdition = item.value;
        if (item.key === 'release_year') config.releaseYear = item.value;
        if (item.key === 'production_domain') config.productionDomain = item.value;
        if (item.key === 'production_label') config.productionLabel = item.value;
        if (item.key === 'developer_name') config.developer = item.value;
        if (item.key === 'developer_url') config.developerUrl = item.value;
      });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error('App config fetch error:', error);

    // Return default config from .env on error
    return NextResponse.json({
      appName: CONFIG.app.name,
      appVersion: CONFIG.app.version,
      appEdition: CONFIG.app.edition,
      releaseYear: CONFIG.app.releaseYear,
      productionLabel: CONFIG.app.productionLabel,
      developer: CONFIG.app.developer,
      developerUrl: CONFIG.app.developerUrl,
      productionDomain: CONFIG.app.productionDomain,
    });
  }
}
