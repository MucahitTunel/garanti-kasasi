/**
 * Varsayılan ayar app.json "version" alanını yok sayar. Burada sayılsın istiyoruz:
 * sürüm artırmak, main'e merge'de OTA yerine yeni production build demektir.
 * @type {import('@expo/fingerprint').Config}
 */
module.exports = {
  sourceSkips: ['PackageJsonScriptsAll', 'GitIgnore'],
};
