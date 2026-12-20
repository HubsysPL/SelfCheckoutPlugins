const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const registryFile = path.join(root, 'registry.json');

const ALLOWED_PERMISSIONS = new Set([
    'settings:read', 'settings:write',
    'transaction:read', 'transaction:write',
    'employees:read', 'media:write',
    'loyalty:read', 'receipts:read', 'customer:auth', 'routes:register'
]);

const registry = JSON.parse(fs.readFileSync(registryFile, 'utf8'));
if (!registry || typeof registry !== 'object' || !Array.isArray(registry.plugins)) {
    throw new Error('registry.json musi zawierać tablicę "plugins".');
}

const seenIds = new Set();
for (const plugin of registry.plugins) {
    if (!plugin || typeof plugin.id !== 'string' || !/^[a-z0-9-]+$/.test(plugin.id)) {
        throw new Error(`Nieprawidłowe id wtyczki: ${plugin?.id}`);
    }
    if (seenIds.has(plugin.id)) {
        throw new Error(`Zduplikowane id wtyczki: ${plugin.id}`);
    }
    seenIds.add(plugin.id);

    for (const field of ['name', 'version', 'description', 'author', 'minAppVersion', 'downloadUrl', 'sha256']) {
        if (!plugin[field] || typeof plugin[field] !== 'string') {
            throw new Error(`Wtyczka ${plugin.id} nie ma wymaganego pola tekstowego "${field}".`);
        }
    }
    if (!/^\d+\.\d+\.\d+$/.test(plugin.version)) {
        throw new Error(`Wtyczka ${plugin.id} ma nieprawidłową wersję: ${plugin.version}`);
    }
    if (!/^[a-f0-9]{64}$/i.test(plugin.sha256)) {
        throw new Error(`Wtyczka ${plugin.id} ma nieprawidłowe sha256.`);
    }
    if (!Array.isArray(plugin.permissions)) {
        throw new Error(`Wtyczka ${plugin.id} musi mieć tablicę "permissions".`);
    }
    for (const perm of plugin.permissions) {
        if (!ALLOWED_PERMISSIONS.has(perm)) {
            throw new Error(`Wtyczka ${plugin.id} deklaruje niedozwolone uprawnienie: ${perm}`);
        }
    }

    const prefix = 'https://raw.githubusercontent.com/HubsysPL/SelfCheckoutPlugins/main/';
    if (plugin.downloadUrl.startsWith(prefix)) {
        const rel = plugin.downloadUrl.slice(prefix.length);
        const localZip = path.join(root, rel);
        if (!fs.existsSync(localZip)) {
            throw new Error(`Brak pliku paczki dla ${plugin.id}: ${rel}`);
        }
        const actualHash = crypto.createHash('sha256').update(fs.readFileSync(localZip)).digest('hex');
        if (actualHash !== plugin.sha256.toLowerCase()) {
            throw new Error(`Nieprawidłowe sha256 dla ${rel}: oczekiwano ${plugin.sha256}, jest ${actualHash}`);
        }
    }
}

console.log(`Registry OK: ${registry.plugins.length} plugin(s) validated.`);
