// Sets Arcade.exe's icon and version strings (pure JS, no Wine needed)
const fs = require('fs'), ResEdit = require('resedit'), [exe, ico] = process.argv.slice(2);
const res = ResEdit.NtExecutableResource.from(ResEdit.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true }));
const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(ico));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, groups.length ? groups[0].id : 1, groups.length ? groups[0].lang : 1033, iconFile.icons.map(i => i.data));
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
if (vi) { const lang = { lang: 1033, codepage: 1200 };
  vi.setStringValues(lang, { ProductName: 'Arcade', FileDescription: 'Arcade', CompanyName: 'Arcade', OriginalFilename: 'Arcade.exe', InternalName: 'Arcade' });
  vi.removeStringValue(lang, 'LegalCopyright'); vi.outputToResourceEntries(res.entries); }
const out = ResEdit.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true }); res.outputResource(out); fs.writeFileSync(exe, Buffer.from(out.generate()));
console.log('icon + metadata set on', exe);
