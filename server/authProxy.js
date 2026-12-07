import axios from 'axios';
import jwt from 'jsonwebtoken';

class AuthProxy {
    constructor(baseUrl, authConfig) {
        this.baseUrl = baseUrl;
        this.authConfig = authConfig;
        this.token = null;
        this.tokenExpiry = null;
        this.rateLimit = {
            maxRequests: authConfig.rateLimit?.maxRequests || 100,
            windowMs: authConfig.rateLimit?.windowMs || 60000,
            requests: []
        };
        this.axiosInstance = axios.create({
            baseURL: baseUrl,
            timeout: authConfig.timeout || 5000
        });
    }

    isRateLimitExceeded() {
        const now = Date.now();
        this.rateLimit.requests = this.rateLimit.requests.filter(
            timestamp => now - timestamp < this.rateLimit.windowMs
        );
        
        if (this.rateLimit.requests.length >= this.rateLimit.maxRequests) {
            console.log('Rate limit exceeded');
            return true;
        }
        this.rateLimit.requests.push(now);
        return false;
    }

    async refreshOAuthToken() {
        try {
            const response = await axios.post(this.authConfig.oauth.tokenUrl, {
                grant_type: 'client_credentials',
                client_id: this.authConfig.oauth.clientId,
                client_secret: this.authConfig.oauth.clientSecret
            });
            
            this.token = response.data.access_token;
            this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
            console.log('OAuth token refreshed successfully');
            return this.token;
        } catch (error) {
            console.log(`Failed to refresh OAuth token: ${error.message}`);
            throw error;
        }
    }
    isJWTExpired(token) {
        try {
            const decoded = jwt.decode(token);
            return decoded.exp * 1000 < Date.now();
        } catch (error) {
            console.log(`Invalid JWT: ${error.message}`);
            return true;
        }
    }

    async applyAuthHeaders(config) {
        const authType = this.authConfig.type?.toLowerCase();
        
        switch (authType) {
            case 'api_key':
                config.headers['Authorization'] = this.authConfig.apiKey;
                break;
                
            case 'jwt':
                if (!this.token || this.isJWTExpired(this.token)) {
                    this.token = this.authConfig.jwt.token;
                    if (this.isJWTExpired(this.token)) {
                        throw new Error('JWT token is expired');
                    }
                }
                config.headers['Authorization'] = `Bearer ${this.token}`;
                break;
                
            case 'oauth':
                if (!this.token || (this.tokenExpiry && Date.now() >= this.tokenExpiry)) {
                    await this.refreshOAuthToken();
                }
                config.headers['Authorization'] = `Bearer ${this.token}`;
                break;
                
            default:
                throw new Error('Unsupported authentication type');
        }
        return config;
    }

    async request(method, endpoint, data = {}, params = {}) {
        if (this.isRateLimitExceeded()) {
            throw new Error('Rate limit exceeded. Please try again later.');
        }

        try {
            const config = {
                method,
                url: endpoint,
                data,
                params,
                headers: {}
            };

            const authConfig = await this.applyAuthHeaders(config);
            
            console.log(`Making ${method} request to ${endpoint}`);
            const response = await this.axiosInstance(authConfig);
            
            console.log(`Request to ${endpoint} successful. Status: ${response.status}`);
            return response.data;
        } catch (error) {
            console.log(`Request to ${endpoint} failed: ${error.message}`);
            throw error;
        }
    }

    async get(endpoint, params = {}) {
        return this.request('get', endpoint, {}, params);
    }

    async post(endpoint, data = {}, params = {}) {
        return this.request('post', endpoint, data, params);
    }

    async put(endpoint, data = {}, params = {}) {
        return this.request('put', endpoint, data, params);
    }

    async delete(endpoint, params = {}) {
        return this.request('delete', endpoint, {}, params);
    }

    switchAuthStrategy(newAuthConfig) {
        this.authConfig = newAuthConfig;
        this.token = null;
        this.tokenExpiry = null;
        console.log(`Switched authentication strategy to ${newAuthConfig.type}`);
    }
}

export default AuthProxy;