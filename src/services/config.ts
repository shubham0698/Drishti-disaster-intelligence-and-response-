/**
 * DRISHTI Central API Configuration & Environment Service
 * Manages and exports all required API keys, endpoints, and credentials
 * from environment variables across client and server runtimes.
 */

/**
 * Interface defining the central API configuration structure
 */
export interface ApiConfig {
  env: string;
  apiBaseUrl: string;
  keys: {
    geminiApiKey?: string;
    weatherApiKey?: string;
    satelliteApiKey?: string;
    isroBhuvanToken?: string;
    routingApiKey?: string;
    cwcApiKey?: string;
  };
  weather: {
    provider: string;
    baseUrl: string;
    apiKey?: string;
    isConfigured: boolean;
  };
  satellite: {
    copernicusHubUrl: string;
    sentinelHubUrl: string;
    bhuvanTileUrl: string;
    apiKey?: string;
    bhuvanToken?: string;
    isConfigured: boolean;
  };
  routing: {
    provider: string;
    baseUrl: string;
    apiKey?: string;
    isConfigured: boolean;
  };
  iotSensors: {
    cwcApiUrl: string;
    syncIntervalMs: number;
    apiKey?: string;
    isConfigured: boolean;
  };
  ai: {
    geminiApiKey?: string;
    hasGeminiKey: boolean;
    isConfigured: boolean;
  };
  database: {
    engine: string;
    databaseUrl?: string;
    isPostgisEnabled: boolean;
    poolSize: number;
    maxOverflow: number;
    isConfigured: boolean;
  };
  getSanitizedConfig: () => ExternalServiceConfig;
}

/**
 * Legacy & Telemetry interface for diagnostic inspectors
 */
export interface ExternalServiceConfig {
  weather: {
    provider: string;
    baseUrl: string;
    hasApiKey: boolean;
    apiKey?: string;
  };
  satellite: {
    copernicusHubUrl: string;
    sentinelHubUrl: string;
    bhuvanTileUrl: string;
    hasApiKey: boolean;
    apiKey?: string;
    bhuvanToken?: string;
  };
  routing: {
    provider: string;
    baseUrl: string;
    hasApiKey: boolean;
    apiKey?: string;
  };
  iotSensors: {
    cwcApiUrl: string;
    syncIntervalMs: number;
    hasApiKey: boolean;
    apiKey?: string;
  };
  ai: {
    hasGeminiKey: boolean;
  };
  database: {
    engine: string;
    isPostgisEnabled: boolean;
    poolSize: number;
    hasDatabaseUrl: boolean;
    databaseUrlMasked?: string;
  };
}

/**
 * Helper to safely resolve environment variables across both Node/Server (process.env)
 * and Vite/Client (import.meta.env) runtimes without throwing errors.
 */
export function getEnvVar(key: string, viteKey?: string): string | undefined {
  // Check process.env (Node.js / Express Server runtime)
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  // Check import.meta.env (Vite client-side runtime)
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    const vKey = viteKey || `VITE_${key}`;
    return (import.meta as any).env[vKey] || (import.meta as any).env[key];
  }
  return undefined;
}

/**
 * Direct API Key Exports from Environment Variables
 */
export const GEMINI_API_KEY: string | undefined = getEnvVar('GEMINI_API_KEY');
export const WEATHER_API_KEY: string | undefined = getEnvVar('WEATHER_API_KEY');
export const SATELLITE_API_KEY: string | undefined = getEnvVar('SATELLITE_API_KEY');
export const ISRO_BHUVAN_TOKEN: string | undefined = getEnvVar('ISRO_BHUVAN_TOKEN');
export const ROUTING_API_KEY: string | undefined = getEnvVar('ROUTING_API_KEY');
export const CWC_API_KEY: string | undefined = getEnvVar('CWC_API_KEY');
export const DATABASE_URL: string | undefined = getEnvVar('DATABASE_URL');
export const POSTGIS_ENABLED: boolean = getEnvVar('POSTGIS_ENABLED') !== 'false';
export const DB_POOL_SIZE: number = parseInt(getEnvVar('DB_POOL_SIZE') || '10', 10);
export const DB_MAX_OVERFLOW: number = parseInt(getEnvVar('DB_MAX_OVERFLOW') || '20', 10);
export const API_BASE_URL: string = getEnvVar('API_BASE_URL', 'VITE_API_BASE_URL') || '/api';
export const NODE_ENV: string = getEnvVar('NODE_ENV') || 'development';

/**
 * Central API Configuration Singleton Object
 */
export const AppConfig: ApiConfig = {
  // System & Application runtime
  env: NODE_ENV,
  apiBaseUrl: API_BASE_URL,

  // Direct Key Collection
  keys: {
    get geminiApiKey() { return getEnvVar('GEMINI_API_KEY'); },
    get weatherApiKey() { return getEnvVar('WEATHER_API_KEY'); },
    get satelliteApiKey() { return getEnvVar('SATELLITE_API_KEY'); },
    get isroBhuvanToken() { return getEnvVar('ISRO_BHUVAN_TOKEN'); },
    get routingApiKey() { return getEnvVar('ROUTING_API_KEY'); },
    get cwcApiKey() { return getEnvVar('CWC_API_KEY'); }
  },

  // Weather & Meteorological Telemetry Service Configuration
  weather: {
    provider: 'Open-Meteo & IMD Integrated Pipeline',
    baseUrl: 'https://api.open-meteo.com/v1',
    get apiKey(): string | undefined {
      return getEnvVar('WEATHER_API_KEY');
    },
    get isConfigured(): boolean {
      return Boolean(this.apiKey);
    }
  },

  // Satellite Remote Sensing (Copernicus Sentinel-1 SAR & ISRO Bhuvan)
  satellite: {
    copernicusHubUrl: 'https://catalogue.dataspace.copernicus.eu/odata/v1',
    sentinelHubUrl: 'https://services.sentinel-hub.com/api/v1',
    bhuvanTileUrl: 'https://bhuvan.nrsc.gov.in/api/v1',
    get apiKey(): string | undefined {
      return getEnvVar('SATELLITE_API_KEY');
    },
    get bhuvanToken(): string | undefined {
      return getEnvVar('ISRO_BHUVAN_TOKEN');
    },
    get isConfigured(): boolean {
      return Boolean(this.apiKey || this.bhuvanToken);
    }
  },

  // Evacuation & Terrain-Weighted Routing (OSRM / OpenRouteService)
  routing: {
    provider: 'OpenRouteService & Local OSRM Engine',
    baseUrl: 'https://api.openrouteservice.org/v2/directions',
    get apiKey(): string | undefined {
      return getEnvVar('ROUTING_API_KEY');
    },
    get isConfigured(): boolean {
      return Boolean(this.apiKey);
    }
  },

  // Central Water Commission (CWC) & IoT Telemetry Broker
  iotSensors: {
    cwcApiUrl: 'https://ffs.india-water.gov.in/api',
    syncIntervalMs: 15000,
    get apiKey(): string | undefined {
      return getEnvVar('CWC_API_KEY');
    },
    get isConfigured(): boolean {
      return Boolean(this.apiKey);
    }
  },

  // Gemini AI Intelligence Engine
  ai: {
    get geminiApiKey(): string | undefined {
      return getEnvVar('GEMINI_API_KEY');
    },
    get hasGeminiKey(): boolean {
      return Boolean(this.geminiApiKey);
    },
    get isConfigured(): boolean {
      return Boolean(this.geminiApiKey);
    }
  },

  // SQLAlchemy / PostGIS Relational Database
  database: {
    engine: 'SQLAlchemy / PostGIS Object-Relational Layer',
    get databaseUrl(): string | undefined {
      return getEnvVar('DATABASE_URL');
    },
    get isPostgisEnabled(): boolean {
      return getEnvVar('POSTGIS_ENABLED') !== 'false';
    },
    get poolSize(): number {
      const val = getEnvVar('DB_POOL_SIZE');
      return val ? parseInt(val, 10) : 10;
    },
    get maxOverflow(): number {
      const val = getEnvVar('DB_MAX_OVERFLOW');
      return val ? parseInt(val, 10) : 20;
    },
    get isConfigured(): boolean {
      return Boolean(this.databaseUrl);
    }
  },

  /**
   * Sanitized configuration summary for client-side diagnostic telemetry
   */
  getSanitizedConfig(): ExternalServiceConfig {
    const rawUrl = this.database.databaseUrl;
    let maskedUrl: string | undefined = undefined;
    if (rawUrl) {
      try {
        const u = new URL(rawUrl);
        maskedUrl = `${u.protocol}//${u.username ? u.username + ':****@' : ''}${u.host}${u.pathname}`;
      } catch {
        maskedUrl = 'postgresql://****:****@****:5432/****';
      }
    }

    return {
      weather: {
        provider: this.weather.provider,
        baseUrl: this.weather.baseUrl,
        hasApiKey: Boolean(this.weather.apiKey)
      },
      satellite: {
        copernicusHubUrl: this.satellite.copernicusHubUrl,
        sentinelHubUrl: this.satellite.sentinelHubUrl,
        bhuvanTileUrl: this.satellite.bhuvanTileUrl,
        hasApiKey: Boolean(this.satellite.apiKey),
        bhuvanToken: this.satellite.bhuvanToken ? 'SET (SECURED)' : undefined
      },
      routing: {
        provider: this.routing.provider,
        baseUrl: this.routing.baseUrl,
        hasApiKey: Boolean(this.routing.apiKey)
      },
      iotSensors: {
        cwcApiUrl: this.iotSensors.cwcApiUrl,
        syncIntervalMs: this.iotSensors.syncIntervalMs,
        hasApiKey: Boolean(this.iotSensors.apiKey)
      },
      ai: {
        hasGeminiKey: this.ai.hasGeminiKey
      },
      database: {
        engine: this.database.engine,
        isPostgisEnabled: this.database.isPostgisEnabled,
        poolSize: this.database.poolSize,
        hasDatabaseUrl: Boolean(rawUrl),
        databaseUrlMasked: maskedUrl
      }
    };
  }
};

/**
 * Standard alias export
 */
export const apiConfig = AppConfig;
export default AppConfig;
