export default {
 base:'/site/', publicDir:false,
 build:{outDir:'../site',emptyOutDir:false,assetsDir:'celestial',assetsInlineLimit:300000,
 rollupOptions:{output:{entryFileNames:'celestial/passport.js',assetFileNames:'celestial/[name][extname]'}}}
}
