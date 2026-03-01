const gulp = require('gulp');
const { src, dest, watch, series } = gulp;
const sass = require('gulp-sass')(require('sass'));
const browserSync = require('browser-sync').create();
const postcss = require('gulp-postcss');
const cssnano = require('cssnano');
const rename = require('gulp-rename');
const autoprefixer = require('autoprefixer');
const mqpacker = require('css-mqpacker');
const csscomb = require('gulp-csscomb');
const fileinclude = require('gulp-file-include');
const delModule = require('del');
const del = delModule.default || delModule;

const paths = {
  scss: './src/scss/**/*.scss',
  html: './*.html',
  parts: './src/parts/**/*.html',
  output: './assets/styles'
};

const plugins = [
  autoprefixer({ overrideBrowserslist: ['last 5 versions'], cascade: false }),
  mqpacker()
];


function clean() {
  return del([paths.output + '/**']);
}

function buildCSS() {
  return src(paths.scss, { sourcemaps: true })
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss(plugins))
    .pipe(csscomb())
    .pipe(dest(paths.output, { sourcemaps: '.' }))
    .pipe(browserSync.stream());
}


function minifyCSS() {
  return src([paths.output + '/*.css', '!' + paths.output + '/*.min.css'])
    .pipe(rename({ suffix: '.min' }))
    .pipe(postcss([cssnano()], { map: false }))
    .pipe(dest(paths.output));
}


function html() {
  return src(paths.html)
    .pipe(fileinclude())
    .pipe(dest('./assets'))
    .pipe(browserSync.stream());
}


function server(done) {
  browserSync.init({ server: { baseDir: './assets' } });
  done();
}


function watcher() {
  watch(paths.scss, series(buildCSS, minifyCSS));
  watch(paths.parts, series(html));
  watch(paths.html, series(html));
}

gulp.task('clean', clean);
gulp.task('buildCSS', buildCSS);
gulp.task('minifyCSS', minifyCSS);
gulp.task('styles', series(buildCSS, minifyCSS));
gulp.task('html', html);
gulp.task('watch', watcher);
gulp.task('default', series(clean, html, buildCSS, minifyCSS, server, watcher));