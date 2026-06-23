/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './resources/**/*.blade.php',
        './resources/**/*.tsx',
        './resources/**/*.ts',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
            },
            colors: {
                ink: '#18222f',
                cloud: '#f7f8fb',
                mint: '#3fb984',
                coral: '#ee6c4d',
                steel: '#506680',
            },
        },
    },
    plugins: [],
};
