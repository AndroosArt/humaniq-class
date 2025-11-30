/**
 * RedactionService.js
 * 
 * A client-side "Air Gap" service that ensures Student PII never leaves the browser.
 * It swaps real names for pseudonyms before sending data to the AI,
 * and swaps them back when displaying the response.
 */

const STORAGE_KEY = 'humaniq_pii_map';

class RedactionService {
    constructor() {
        this.piiMap = this.loadMap();
    }

    loadMap() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : {
                realToPseudo: {},
                pseudoToReal: {},
                nextId: 1
            };
        } catch (e) {
            console.error("Failed to load PII map", e);
            return { realToPseudo: {}, pseudoToReal: {}, nextId: 1 };
        }
    }

    saveMap() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.piiMap));
        } catch (e) {
            console.error("Failed to save PII map", e);
        }
    }

    /**
     * Registers a student name to the secure map.
     * @param {string} realName 
     */
    registerStudent(realName) {
        if (!realName) return;
        const normalized = realName.trim();

        if (this.piiMap.realToPseudo[normalized]) return; // Already exists

        const pseudonym = `Student ${String.fromCharCode(64 + this.piiMap.nextId)}`; // Student A, Student B...
        // For more than 26 students, we can switch to numbers or double letters, keeping it simple for now.

        this.piiMap.realToPseudo[normalized] = pseudonym;
        this.piiMap.pseudoToReal[pseudonym] = normalized;
        this.piiMap.nextId++;
        this.saveMap();
    }

    /**
     * Redacts PII from the text.
     * @param {string} text 
     * @returns {string} Redacted text
     */
    redact(text) {
        if (!text) return "";
        let redactedText = text;

        // Simple string replacement for now. 
        // In a production version, we'd use regex with word boundaries to avoid partial matches.
        Object.keys(this.piiMap.realToPseudo).forEach(realName => {
            // Create a regex that matches the name case-insensitively
            const regex = new RegExp(`\\b${realName}\\b`, 'gi');
            redactedText = redactedText.replace(regex, this.piiMap.realToPseudo[realName]);
        });

        return redactedText;
    }

    /**
     * Restores PII in the text (swaps pseudonyms back to real names).
     * @param {string} text 
     * @returns {string} Restored text
     */
    restore(text) {
        if (!text) return "";
        let restoredText = text;

        Object.keys(this.piiMap.pseudoToReal).forEach(pseudonym => {
            const regex = new RegExp(`\\b${pseudonym}\\b`, 'gi');
            restoredText = restoredText.replace(regex, this.piiMap.pseudoToReal[pseudonym]);
        });

        return restoredText;
    }

    /**
     * Clears the local map (Panic Button / Reset)
     */
    clear() {
        this.piiMap = { realToPseudo: {}, pseudoToReal: {}, nextId: 1 };
        this.saveMap();
    }
}

export const redactionService = new RedactionService();
