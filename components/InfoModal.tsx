

import React, { useEffect, useState } from 'react';

const LinkedInIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-5 h-5"}>
        <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.25 6.5 1.75 1.75 0 016.5 8.25zM19 19h-3v-4.74c0-1.42-.6-2.38-1.77-2.38-1.25 0-1.73.96-1.73 2.38V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.1 1.16 3.1 3.99z"></path>
    </svg>
);

const GitHubIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-5 h-5"}>
        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.165 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.03-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.378.203 2.398.1 2.65.64.7 1.028 1.595 1.028 2.688 0 3.848-2.338 4.695-4.566 4.942.359.308.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.578.688.482A10.001 10.001 0 0022 12c0-5.523-4.477-10-10-10z" clipRule="evenodd"></path>
    </svg>
);

// Roadmap Icons
const CpuChipIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path d="M11 2.05a.75.75 0 0 1 .5.7v1.513a.75.75 0 0 1-1.5 0V2.75a.75.75 0 0 1 1-.7ZM5.75 4.5a.75.75 0 0 0-1.5 0v1.513a.75.75 0 0 0 1.5 0V4.5ZM15.75 4.5a.75.75 0 0 0-1.5 0v1.513a.75.75 0 0 0 1.5 0V4.5ZM11 15.95a.75.75 0 0 0 1 .7v1.513a.75.75 0 0 0-1.5 0V16.65a.75.75 0 0 0 .5-.7ZM5.75 13.987a.75.75 0 0 1 1.5 0V15.5a.75.75 0 0 1-1.5 0v-1.513ZM15.75 13.987a.75.75 0 0 1 1.5 0V15.5a.75.75 0 0 1-1.5 0v-1.513Z" /><path fillRule="evenodd" d="M3 5.5A2.5 2.5 0 0 1 5.5 3h9A2.5 2.5 0 0 1 17 5.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 3 14.5v-9ZM5.5 4.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-9Z" clipRule="evenodd" /><path d="M6 7.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5H6.75a.75.75 0 0 1-.75-.75Zm0 2.5a.75.75 0 0 1 .75-.75h5.5a.75.75 0 0 1 0 1.5H6.75a.75.75 0 0 1-.75-.75Zm.75 1.75a.75.75 0 0 0 0 1.5h3.5a.75.75 0 0 0 0-1.5h-3.5Z" /></svg>;
const OpenRouterIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M17 6.535V13.466c0 .874-.46 1.666-1.198 2.086l-5 2.5a2.25 2.25 0 0 1-2.604 0l-5-2.5A2.25 2.25 0 0 1 2 13.466V6.535a2.25 2.25 0 0 1 1.198-2.086l5-2.5a2.25 2.25 0 0 1 2.604 0l5 2.5A2.25 2.25 0 0 1 17 6.535ZM10 12.87l-5-2.5v-3.74l5 2.5v3.74Zm0 2.25-5-2.5 1.198-.599L10 14.52l3.802-1.9L15 12.62l-5 2.5Zm5-6.24-5-2.5v3.74l5 2.5v-3.74Z" clipRule="evenodd" /></svg>;
const CropIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path d="M18 5a2 2 0 0 0-2-2h-3a.75.75 0 0 0 0 1.5h3v3a.75.75 0 0 0 1.5 0v-3ZM5 3a2 2 0 0 0-2 2v3a.75.75 0 0 0 1.5 0V5h3a.75.75 0 0 0 0-1.5H5Z" /><path fillRule="evenodd" d="M12.5 5a.75.75 0 0 0-.75.75v8.5a.75.75 0 0 0 1.5 0V5.75A.75.75 0 0 0 12.5 5ZM5 12.5a.75.75 0 0 1 .75-.75h8.5a.75.75 0 0 1 0 1.5H5.75a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" /></svg>;
const SwatchIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M7 3.5A1.5 1.5 0 0 1 8.5 2h7.879a1.5 1.5 0 0 1 1.06.44l.561.56a1.5 1.5 0 0 1 0 2.122l-7.25 7.25a.75.75 0 0 1-1.06 0L2.439 7.121a1.5 1.5 0 0 1 0-2.122l.561-.56A1.5 1.5 0 0 1 4.06 3H6V2.75A.75.75 0 0 0 5.25 2a.75.75 0 0 0 0 1.5V3h.25A1.75 1.75 0 0 0 7 3.5ZM9.25 6a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5ZM6 8.75A.75.75 0 0 1 6.75 8h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 6 8.75Zm2.25.75a.75.75 0 0 0-1.5 0v.5a.75.75 0 0 0 1.5 0v-.5Z" clipRule="evenodd" /></svg>;
const WrenchIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M11.04 2.113a.75.75 0 0 0-1.08 0l-7.5 7.5a.75.75 0 0 0 0 1.08l3.364 3.363a.75.75 0 0 0 1.08 0l7.5-7.5a.75.75 0 0 0 0-1.08l-3.364-3.363ZM12.1 4.22l5.69 5.69-3.364 3.363-5.69-5.69L12.1 4.22ZM9.03 9.78l-5.69 5.69a.75.75 0 0 0 1.08 1.08l5.69-5.69-1.08-1.08Z" clipRule="evenodd" /></svg>;
const UserIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2ZM10 15a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 15ZM10 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM15 10a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75ZM2.75 10a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 2.75 10Z" clipRule="evenodd" /></svg>;
const StarIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M10.868 2.884c.321-.662 1.215-.662 1.536 0l1.681 3.468 3.82 1.016c.732.194.957 1.091.445 1.587l-2.964 2.548 1.02 4.144c.174.71-.586 1.284-1.229.932L10 14.347l-3.832 2.235c-.643.352-1.403-.222-1.229-.932l1.02-4.144-2.964-2.548c-.512-.496-.287-1.393.445-1.587l3.82-1.016 1.681-3.468Z" clipRule="evenodd" /></svg>;
const ChatBubbleIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M2.5 4A1.5 1.5 0 0 1 4 2.5h12A1.5 1.5 0 0 1 17.5 4v8.5A1.5 1.5 0 0 1 16 14H6.621a1.5 1.5 0 0 0-1.06.44L2.439 17.57A.75.75 0 0 1 2 17V4Zm12.5.5a.5.5 0 0 0-.5-.5H4a.5.5 0 0 0-.5.5v12.28l1.854-1.853a.75.75 0 0 1 .53-.217H16a.5.5 0 0 0 .5-.5V4.5Z" clipRule="evenodd" /></svg>;
const CheckCircleIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" /></svg>;
const PersonaIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2Z" /><path fillRule="evenodd" d="M3.01 6.142a.75.75 0 0 1 .75-.75h12.48a.75.75 0 0 1 .75.75v3.618a.75.75 0 0 1-.22.53l-1.44 1.44a.75.75 0 0 1-1.06 0l-.72-.72a.75.75 0 0 0-1.06 0l-.72.72a.75.75 0 0 1-1.06 0l-1.59-1.59a.75.75 0 0 0-1.06 0l-1.59 1.59a.75.75 0 0 1-1.06 0l-.72-.72a.75.75 0 0 0-1.06 0l-.72.72a.75.75 0 0 1-1.06 0l-1.44-1.44a.75.75 0 0 1-.22-.53V6.142Zm3.24-.75a.75.75 0 0 1 0 1.5h-.001a.75.75 0 0 1 0-1.5h.001ZM13.75 6a.75.75 0 0 0-1.5 0h.001a.75.75 0 0 0 1.5 0h-.001ZM10 18a.75.75 0 0 1-.75-.75v-1.5a.75.75 0 0 1 1.5 0v1.5A.75.75 0 0 1 10 18Z" clipRule="evenodd" /></svg>;
const MicrophoneIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path d="M7 4a3 3 0 0 1 6 0v6a3 3 0 1 1-6 0V4Z" /><path d="M5.5 8.5a2.5 2.5 0 0 1 2-2.45V6h-1.5a.75.75 0 0 1 0-1.5h4.5a.75.75 0 0 1 0 1.5H12.5v.05a2.5 2.5 0 0 1 2 2.45v3a2.5 2.5 0 0 1-2 2.45V16h1.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5H8v-.05a2.5 2.5 0 0 1-2-2.45v-3Z" /></svg>;
const CommandLineIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75Zm0 10.5a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" /><path d="M4.903 8.16a.75.75 0 0 1 1.06 0l2.25 2.25a.75.75 0 0 1 0 1.06l-2.25 2.25a.75.75 0 0 1-1.06-1.06L6.374 11 4.903 9.22a.75.75 0 0 1 0-1.06Z" /></svg>;
const DocumentDuplicateIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path d="M7 3.5A1.5 1.5 0 0 1 8.5 2h3.879a1.5 1.5 0 0 1 1.06.44l3.122 3.12A1.5 1.5 0 0 1 17 6.622V16.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 16.5v-13Z" /><path d="M4.5 6A1.5 1.5 0 0 0 3 7.5v10A1.5 1.5 0 0 0 4.5 19h7a1.5 1.5 0 0 0 1.5-1.5v-2a.75.75 0 0 0-1.5 0v2h-7v-10h2a.75.75 0 0 0 0-1.5h-2Z" /></svg>;
const CursorArrowRaysIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M10 3a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 3ZM5.204 4.454a.75.75 0 0 1 1.06 0l1.061 1.06a.75.75 0 0 1-1.06 1.06L5.204 5.514a.75.75 0 0 1 0-1.06ZM2.75 9.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Zm12.292-4.796a.75.75 0 0 1 0 1.06l-1.06 1.061a.75.75 0 1 1-1.06-1.06l1.06-1.06a.75.75 0 0 1 1.06 0ZM10 15.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 1.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM16.5 9.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Zm-4.256 5.296a.75.75 0 0 1 0 1.06l-1.061 1.06a.75.75 0 1 1-1.06-1.06l1.06-1.06a.75.75 0 0 1 1.06 0Zm-5.582.001a.75.75 0 0 1 1.06 0l1.06 1.061a.75.75 0 0 1-1.06 1.06l-1.06-1.06a.75.75 0 0 1 0-1.06ZM10 17a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 17Z" clipRule="evenodd" /></svg>;
const ArchiveBoxIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 .75.75v2.5a.75.75 0 0 1-1.5 0V5.5H3.5v1.75a.75.75 0 0 1-1.5 0v-2.5ZM3.5 9.25a.75.75 0 0 0 0 1.5h13a.75.75 0 0 0 0-1.5h-13Z" clipRule="evenodd" /><path d="M2.16 11.72a.75.75 0 0 1 .74-.67h14.2a.75.75 0 0 1 .74.67l-1.002 5.013a1.75 1.75 0 0 1-1.73 1.517H5.632a1.75 1.75 0 0 1-1.73-1.517L2.16 11.72Z" /></svg>;
const ViewColumnsIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M2 3.5A1.5 1.5 0 0 1 3.5 2h13A1.5 1.5 0 0 1 18 3.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 16.5v-13Zm1.5-.5a.5.5 0 0 0-.5.5v13c0 .276.224.5.5.5h4.5v-14h-4.5ZM9.5 17V3h7a.5.5 0 0 1 .5.5v13a.5.5 0 0 1-.5.5h-7Z" clipRule="evenodd" /></svg>;
const MagnifyingGlassIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clipRule="evenodd" /></svg>;
const DevicePhoneMobileIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M6.5 3a.75.75 0 0 0-.75.75v12.5c0 .414.336.75.75.75h7a.75.75 0 0 0 .75-.75V3.75a.75.75 0 0 0-.75-.75h-7ZM5 3.75A2.25 2.25 0 0 1 7.25 1.5h5.5A2.25 2.25 0 0 1 15 3.75v12.5A2.25 2.25 0 0 1 12.75 18.5h-5.5A2.25 2.25 0 0 1 5 16.25V3.75Z" clipRule="evenodd" /><path d="M9.5 14a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" /></svg>;

// Projects Icons
const PuzzlePieceIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M14.5,4A1.5,1.5,0,0,0,13,5.5V6H11.5A1.5,1.5,0,0,0,10,4.5a1.5,1.5,0,0,0-3,0A1.5,1.5,0,0,0,8.5,6H7V5.5A1.5,1.5,0,0,0,5.5,4a1.5,1.5,0,0,0,0,3A1.5,1.5,0,0,0,7,8.5V10H5.5A1.5,1.5,0,0,0,4,11.5a1.5,1.5,0,0,0,3,0A1.5,1.5,0,0,0,5.5,10H7v1.5A1.5,1.5,0,0,0,8.5,13a1.5,1.5,0,0,0,0,3,1.5,1.5,0,0,0,1.5-1.5V13h1.5A1.5,1.5,0,0,0,13,14.5a1.5,1.5,0,0,0,3,0,1.5,1.5,0,0,0-1.5-1.5H13V11.5a1.5,1.5,0,0,0,1.5-1.5,1.5,1.5,0,0,0,0-3A1.5,1.5,0,0,0,13,8.5V7h1.5A1.5,1.5,0,0,0,16,5.5,1.5,1.5,0,0,0,14.5,4Z" clipRule="evenodd" /></svg>;
const BeakerIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M8.25 2.25A2.75 2.75 0 0 0 5.5 5v.111l1.455 9.7a.75.75 0 0 0 1.488-.222L7.02 5.44a.75.75 0 0 1 .73-.894h4.5a.75.75 0 0 1 .73.894l-1.423 9.144a.75.75 0 0 0 1.488.222l1.455-9.7V5a2.75 2.75 0 0 0-2.75-2.75h-4.5Zm-.15 9.75a.75.75 0 0 1 .75-.75h2.3a.75.75 0 0 1 0 1.5h-2.3a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" /></svg>;
const FlowchartIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path d="M11.5 3.5a1.5 1.5 0 0 1 3 0V4a1.5 1.5 0 0 1-3 0v-.5ZM11.5 7a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1-3 0V7ZM10 3.5a1.5 1.5 0 0 0-3 0V4a1.5 1.5 0 0 0 3 0v-.5ZM10 7a1.5 1.5 0 0 0-3 0v.5a1.5 1.5 0 0 0 3 0V7Z" /><path fillRule="evenodd" d="M8.75 10.75a.75.75 0 0 0-1.5 0v1.332c-1.36.21-2.438.74-3.25 1.256v-2.338a.75.75 0 0 0-1.5 0v3.088c0 .633.228 1.18.612 1.623a3.487 3.487 0 0 0 2.213 1.24c.49.11 1.01.17 1.547.19v.757a.75.75 0 0 0 1.5 0v-.757c.536-.02 1.057-.08 1.547-.19a3.487 3.487 0 0 0 2.213-1.24c.384-.443.612-.99.612-1.623v-3.088a.75.75 0 0 0-1.5 0v2.338c-.812-.516-1.89-1.046-3.25-1.256V10.75Z" clipRule="evenodd" /></svg>;

// Research Icons
const AcademicCapIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path d="M10.362 1C10.038 1 9.75 1.254 9.75 1.542v1.666c0 .288.288.542.612.542s.612-.254.612-.542V1.542C11 1.254 10.712 1 10.362 1Z" /><path fillRule="evenodd" d="M3 4.542A2.25 2.25 0 0 1 5.25 2.292H6.75a.75.75 0 0 1 0 1.5H5.25a.75.75 0 0 0-.75.75v10.5a.75.75 0 0 0 .75.75h9.5a.75.75 0 0 0 .75-.75V4.542a.75.75 0 0 0-.75-.75h-1.5a.75.75 0 0 1 0-1.5h1.5A2.25 2.25 0 0 1 17 4.542v10.5A2.25 2.25 0 0 1 14.75 17.292h-9.5A2.25 2.25 0 0 1 3 15.042V4.542Z" clipRule="evenodd" /><path d="M7 8.292a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5H7Z" /></svg>;
const DocumentTextIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M4.25 5.5A.75.75 0 0 0 5 6.25v8.5A.75.75 0 0 0 5.75 15h8.5A.75.75 0 0 0 15 14.25v-8.5A.75.75 0 0 0 14.25 5h-1.5a.75.75 0 0 1 0-1.5h1.5A2.25 2.25 0 0 1 17 5.75v8.5A2.25 2.25 0 0 1 14.75 17h-8.5A2.25 2.25 0 0 1 3 14.75v-8.5A2.25 2.25 0 0 1 5.25 4h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 0-.75.75Zm7-1.5a.75.75 0 0 0 0-1.5h-3a.75.75 0 0 0 0 1.5h3Z" clipRule="evenodd" /><path d="M7 8.25a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 7 8.25Zm0 2.5a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 7 10.75Z" /></svg>;
const ArrowTopRightOnSquareIcon = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-6 h-6"}><path fillRule="evenodd" d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h5a.75.75 0 0 1 0 1.5h-5Z" clipRule="evenodd" /><path fillRule="evenodd" d="M6.194 12.806a.75.75 0 0 0 1.06.04L15.5 5.612V9.25a.75.75 0 0 0 1.5 0V3.75A.75.75 0 0 0 16.25 3h-5.5a.75.75 0 0 0 0 1.5h3.638l-8.222 8.222a.75.75 0 0 0 .04 1.06Z" clipRule="evenodd" /></svg>;

const developers = [
    { name: 'Adhiraj Jagtap', linkedin: 'https://www.linkedin.com/in/adhiraj-jagtap/', github: 'https://github.com/adhraj12' },
    { name: 'Parth Takate', linkedin: 'https://www.linkedin.com/in/parth-takate182/', github: 'https://github.com/Parthtakate' },
    { name: 'Vaibhav Shelke', linkedin: 'https://www.linkedin.com/in/vaibhav-shelke-4aa807333/', github: null },
    { name: 'Indra Kale', linkedin: null, github: null },
];

const guide = {
    name: 'Dr. Jitendra Musale',
    linkedin: 'https://www.linkedin.com/in/dr-jitendra-musale-a7493a53/',
};

interface RoadmapItem {
    id: number;
    title: string;
    description: string;
    icon: React.ReactNode;
    status: 'completed' | 'in-progress' | 'planned';
    completedDate?: string;
}

const roadmapItems: RoadmapItem[] = [
    { id: 11, title: 'Audio Input (Speech-to-Text)', description: 'Add a microphone button to the chat input to allow users to speak their messages, which will be transcribed to text.', icon: <MicrophoneIcon />, status: 'completed', completedDate: '22/10/2025' },
    { id: 1, title: 'Functional Model Selection', description: 'Enable the model selection dropdown in Settings and add more models from the Gemini family.', icon: <CpuChipIcon />, status: 'completed', completedDate: '24/10/2025' },
    { id: 17, title: 'Responsive Mobile & Tablet UI', description: 'Adapt the entire interface for a seamless experience on mobile and tablet devices, including touch-friendly controls and optimized layouts.', icon: <DevicePhoneMobileIcon />, status: 'completed', completedDate: '27/10/2025' },
    { id: 2, title: 'Multi-Provider & OpenRouter Support', description: 'Integrate other API providers like OpenAI, Anthropic, and services like OpenRouter for wider model access.', icon: <OpenRouterIcon />, status: 'completed', completedDate: '27/10/2025' },
    { id: 13, title: 'Session Management', description: 'Add the ability to save the entire application state (chat, memory, logs) to a local file and load it back in later.', icon: <DocumentDuplicateIcon />, status: 'completed', completedDate: '31/10/2025' },
    { id: 14, title: 'Interactive Onboarding Tour', description: 'Implement a guided tour for new users to highlight key features like the "What-If" toggles and memory management panels.', icon: <CursorArrowRaysIcon />, status: 'in-progress' },
    { id: 9, title: 'Agent Personas', description: 'Introduce selectable AI personas (e.g., "Creative Assistant", "Code Helper") to alter the base system instruction and conversational style.', icon: <PersonaIcon />, status: 'planned' },
    { id: 15, title: 'Multi-Modal File Attachments', description: 'Expand file handling beyond images to include text-based files like PDF, TXT, and CSV for document analysis.', icon: <ArchiveBoxIcon />, status: 'planned' },
    { id: 10, title: 'Resizable & Customizable Layout', description: 'Allow the vertical divider to be dragged and enable reordering or collapsing of the side panels for a fully personalized workspace.', icon: <ViewColumnsIcon />, status: 'planned' },
    { id: 16, title: 'Chat History Search & Filtering', description: 'Add a search bar to quickly find keywords or phrases within the current conversation history.', icon: <MagnifyingGlassIcon />, status: 'planned' },
    { id: 12, title: 'Enhanced Input with Slash Commands', description: 'Implement power-user slash commands (e.g., "/generate", "/forget") directly in the chat input for faster actions.', icon: <CommandLineIcon />, status: 'planned' },
    { id: 3, title: 'Advanced Theme Personalization', description: "Go beyond backgrounds. Allow users to customize UI colors and fonts, and add new themes like a retro 'Matrix' or a full-screen 'Terminal' mode.", icon: <SwatchIcon />, status: 'planned' },
    { id: 4, title: 'Background Image Cropping', description: 'Implement a cropping tool for custom background image uploads to allow for better placement.', icon: <CropIcon />, status: 'planned' },
    { id: 5, title: 'Theme Engine Enhancements', description: 'Improve the visual fidelity and performance of the Black Hole and Milky Way WebGL background themes.', icon: <WrenchIcon />, status: 'planned' },
    { id: 6, title: 'User Authentication', description: 'Add Firebase authentication to save user sessions, chat history, and preferences across devices.', icon: <UserIcon />, status: 'planned' },
    { id: 7, title: 'Achievement System', description: 'Introduce a rewards or achievements section to gamify the user experience and encourage exploration of all features.', icon: <StarIcon />, status: 'planned' },
    { id: 8, title: 'Feedback Mechanism', description: 'Implement a dedicated section for users to submit feedback, suggestions, and bug reports directly.', icon: <ChatBubbleIcon />, status: 'planned' },
];


const getTabPillStyle = (isActive: boolean) => {
    const baseStyle = 'px-3 py-1.5 text-sm font-medium rounded-lg cursor-pointer transition-all active:scale-95';
    if (!isActive) {
        return `${baseStyle} bg-transparent text-white/60 hover:bg-white/10 hover:text-white`;
    }
    return `${baseStyle} bg-indigo-500/30 text-indigo-300`;
}

const InfoModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [activeTab, setActiveTab] = useState<'about' | 'roadmap' | 'developers' | 'projects' | 'research' | 'feedback'>('about');

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    const AboutSection = () => (
        <div className="space-y-6 text-white/90">
            <div>
                <h3 className="font-bold text-lg text-cyan-300 mb-2">What is Incremental Context Distillation?</h3>
                <p>This application demonstrates a memory management technique for Large Language Models (LLMs) called Incremental Context Distillation. The goal is to enable long, coherent conversations without sending the entire chat history with every request. This significantly reduces token usage and API costs, making extended interactions with models like Gemini more efficient.</p>
            </div>

            <div>
                <h3 className="font-bold text-lg text-cyan-300 mb-2">How It Works</h3>
                <p className="mb-4">The system uses a tiered memory architecture, which you can see in the <strong>Memory State</strong> panel on the right:</p>
                <ul className="list-disc list-inside space-y-3 pl-2">
                    <li>
                        <strong className="text-white">Short-Term Memory (STM):</strong> Holds the most recent conversational turns. It's a high-fidelity, verbatim record of the immediate context.
                    </li>
                    <li>
                        <strong className="text-white">Distillation:</strong> Once the STM reaches capacity (e.g., 10 turns), a background process uses the LLM to summarize its contents. This summary captures the key facts, topics, and decisions. You can see this process happen in the <strong>System Log</strong>.
                    </li>
                    <li>
                        <strong className="text-white">Long-Term Memory (LTM):</strong> The distilled summaries are appended to the LTM, which is a growing, narrative summary of the entire conversation.
                    </li>
                     <li>
                        <strong className="text-white">Compression:</strong> To prevent the LTM itself from becoming too large, it is periodically compressed. The system uses the LLM again to create a new, more concise summary of all the existing summaries.
                    </li>
                </ul>
            </div>

            <div>
                <h3 className="font-bold text-lg text-cyan-300 mb-2">Exploring the Demo</h3>
                 <p className="mb-4">This is an interactive sandbox. Try out the features to understand the impact of the memory system:</p>
                <ul className="list-disc list-inside space-y-3 pl-2">
                    <li>
                        <strong>Chat Interface:</strong>
                        <ul className="list-['-_'] list-inside pl-4 text-white/80">
                            <li>Have a conversation with the AI. You can attach images for context or ask it to edit an image by replying to it.</li>
                            <li>To generate a new image, use the tools menu or type a prompt like: `[Image Generation Prompt]: "a cat wearing a wizard hat"`.</li>
                        </ul>
                    </li>
                    <li>
                        <strong>Memory State Panel:</strong>
                         <ul className="list-['-_'] list-inside pl-4 text-white/80">
                            <li>Watch the LTM and STM evolve as you chat.</li>
                            <li><strong>Click</strong> on any turn in the STM to scroll directly to it in the chat history.</li>
                            <li><strong>Forget a turn:</strong> Hover over a turn in the STM and click the trash icon. This removes it from the AI's immediate context. Ask a follow-up question to see how the missing information affects its response!</li>
                        </ul>
                    </li>
                    <li>
                        <strong>"What-If" Toggles:</strong>
                        <ul className="list-['-_'] list-inside pl-4 text-white/80">
                            <li>Below the chat input, you'll find "Use LTM" and "Use STM" switches.</li>
                            <li><strong>Turn one off</strong> before sending your next message to simulate what the AI would say without that part of its memory. It's a powerful way to see the memory system's value in real-time.</li>
                        </ul>
                    </li>
                    <li>
                        <strong>System Log & Cost Analysis:</strong>
                         <ul className="list-['-_'] list-inside pl-4 text-white/80">
                            <li>The <strong>System Log</strong> shows all the background work: API calls, summarizations, and cost calculations.</li>
                            <li>The <strong>Next Request Tokens</strong> panel shows the token count for the *next* message, comparing the distilled context (Actual) to sending the entire history (Hypothetical).</li>
                            <li>Click <strong>View Cost Analysis</strong> for a full breakdown of the session's estimated savings.</li>
                        </ul>
                    </li>
                </ul>
            </div>
        </div>
    );

    const DeveloperCard: React.FC<{ person: { name: string; linkedin: string | null; github?: string | null }, role: string }> = ({ person, role }) => (
        <div className="bg-white/5 p-4 rounded-lg border border-white/10 flex flex-col">
            <h4 className="font-bold text-lg text-white">{person.name}</h4>
            <p className="text-sm text-cyan-300 mb-2">{role}</p>
            <div className="flex-grow">
                <p className="text-xs text-white/70">Department of Computer Engineering</p>
                <p className="text-xs text-white/70 mb-3">ABMSP’s Anantrao Pawar College of Engineering and Research</p>
            </div>
            <div className="flex items-center gap-3 mt-auto">
                {person.linkedin && (
                    <a href={person.linkedin} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white transition-colors" aria-label={`${person.name}'s LinkedIn`}>
                        <LinkedInIcon />
                    </a>
                )}
                {person.github && (
                    <a href={person.github} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white transition-colors" aria-label={`${person.name}'s GitHub`}>
                        <GitHubIcon />
                    </a>
                )}
            </div>
        </div>
    );

    const DevelopersSection = () => (
         <div className="space-y-6 text-white/90">
             <div>
                <h3 className="font-bold text-lg text-fuchsia-300 mb-3">Developed By</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {developers.map(dev => (
                        <DeveloperCard key={dev.name} person={dev} role="Developer" />
                    ))}
                </div>
            </div>
            <div>
                <h3 className="font-bold text-lg text-fuchsia-300 mb-3">Under the guidance of</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DeveloperCard person={guide} role="Guide" />
                </div>
            </div>
         </div>
    );

    const RoadmapSection = () => {
        const StatusIndicator: React.FC<{ status: string }> = ({ status }) => {
            const baseClasses = "w-8 h-8 rounded-full flex items-center justify-center border-2 bg-slate-900";
    
            switch (status) {
                case 'in-progress':
                    return (
                        <div className={`${baseClasses} border-indigo-400 shadow-[0_0_12px] shadow-indigo-500/50`}>
                            <div className="w-3 h-3 rounded-sm bg-indigo-400 animate-pulse transform-gpu"></div>
                        </div>
                    );
                case 'completed':
                    return (
                        <div className={`${baseClasses} border-emerald-400 bg-emerald-500/10`}>
                            <CheckCircleIcon className="w-5 h-5 text-emerald-300" />
                        </div>
                    );
                case 'planned':
                default:
                    return (
                        <div className={`${baseClasses} border-slate-600`}>
                            <div className="w-2 h-2 rounded-full bg-slate-500"></div>
                        </div>
                    );
            }
        };

        const statusOrder: Record<RoadmapItem['status'], number> = {
            completed: 0,
            'in-progress': 1,
            planned: 2,
        };
        
        const sortedRoadmapItems = [...roadmapItems].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
    
        return (
            <div className="relative py-4">
                {/* Central Timeline Bar */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-white/10 md:left-1/2 md:-translate-x-px" aria-hidden="true"></div>
    
                <div className="space-y-8 md:space-y-16">
                    {sortedRoadmapItems.map((item, index) => (
                        <div key={item.id} className="relative pl-12 md:pl-0 md:flex md:items-center md:justify-center">
    
                             {/* The status indicator, with responsive positioning */}
                            <div className="absolute left-6 top-1 -translate-x-1/2 md:left-1/2 md:top-auto z-10" aria-hidden="true">
                                <StatusIndicator status={item.status} />
                            </div>
    
                            {/* The card container, with responsive width and positioning */}
                            <div className={`md:w-[calc(50%-2.5rem)] ${ index % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto' }`}>
                                <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm relative">
                                    {/* Connector line for desktop only */}
                                    <div
                                        className={`hidden md:block absolute top-1/2 -translate-y-1/2 h-0.5 bg-white/20 w-10 ${
                                            index % 2 === 0 ? 'left-full' : 'right-full'
                                        }`}
                                        aria-hidden="true"
                                    ></div>
    
                                    {/* Card Content with responsive text alignment */}
                                    <div className={`flex items-center gap-4 ${ index % 2 !== 0 ? 'md:flex-row-reverse' : '' }`}>
                                       <div className="text-cyan-300 flex-shrink-0">{item.icon}</div>
                                       <h4 className={`font-bold text-lg text-white flex-grow ${ index % 2 !== 0 ? 'md:text-right' : 'text-left' }`}>
                                           {item.title}
                                       </h4>
                                    </div>
                                    <p className={`mt-2 text-sm text-white/70 ${ index % 2 !== 0 ? 'md:text-right' : 'text-left' }`}>
                                        {item.description}
                                    </p>
                                    {item.status === 'completed' && item.completedDate && (
                                        <div className={`mt-3 flex items-center gap-1.5 text-xs text-emerald-400/90 ${ index % 2 !== 0 ? 'md:justify-end' : 'justify-start' }`}>
                                            <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
                                            <span>Completed: {item.completedDate}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const ProjectCard: React.FC<{ icon: React.ReactNode; title: string; description: string; link: string; }> = ({ icon, title, description, link }) => (
        <div className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col hover:bg-white/10 hover:border-white/20 transition-all">
            <div className="flex items-start gap-3">
                {icon}
                <h4 className="font-bold text-lg text-white flex-grow">{title}</h4>
            </div>
            <p className="text-sm text-white/80 mt-2 mb-4 flex-grow">{description}</p>
            <div className="mt-auto">
                <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-600/50 hover:bg-slate-500/50 text-xs font-semibold text-white/90 transition-colors">
                    <GitHubIcon className="w-4 h-4" />
                    <span>View on GitHub</span>
                </a>
            </div>
        </div>
    );

    const UpcomingProjectItem: React.FC<{ icon: React.ReactNode; title: string; description: string; }> = ({ icon, title, description }) => (
        <div className="bg-black/20 p-4 rounded-lg flex items-start gap-4 border border-transparent hover:border-amber-500/20 transition-all">
            <div className="flex-shrink-0 mt-1">{icon}</div>
            <div>
                <div className="flex items-center justify-between">
                    <h5 className="font-semibold text-white">{title}</h5>
                    <span className="text-xs font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">COMING SOON</span>
                </div>
                <p className="text-sm text-white/70 mt-1">{description}</p>
            </div>
        </div>
    );

    const ProjectsSection = () => (
        <div className="space-y-8 text-white/90">
            <div>
                <h3 className="font-bold text-lg text-sky-300 mb-4">Live Projects</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ProjectCard
                        icon={<PuzzlePieceIcon className="w-8 h-8 text-indigo-400 flex-shrink-0" />}
                        title="LinkedIn Tango Solver"
                        description="An automated browser extension to solve LinkedIn's 'Tango' word puzzle game, helping you climb the leaderboards effortlessly."
                        link="https://github.com/adhraj12/LinkedIn-Tango-solver-extension"
                    />
                    <ProjectCard
                        icon={<PuzzlePieceIcon className="w-8 h-8 text-indigo-400 flex-shrink-0" />}
                        title="LinkedIn Sudoku Solver"
                        description="A powerful browser extension that provides instant solutions for LinkedIn's 'Sudoku' puzzle, sharpening your logical skills."
                        link="https://github.com/adhraj12/LinkedIn-Sudoku-solver-extension"
                    />
                    <ProjectCard
                        icon={<PuzzlePieceIcon className="w-8 h-8 text-indigo-400 flex-shrink-0" />}
                        title="LinkedIn Zip Solver"
                        description="An efficient solver extension for LinkedIn's 'Zip' connection puzzle, designed to find the optimal path between nodes quickly."
                        link="https://github.com/adhraj12/LinkedIn-Zip-solver-extension"
                    />
                </div>
            </div>
    
            <div>
                <h3 className="font-bold text-lg text-amber-300 mb-4">Upcoming Ideas</h3>
                <div className="space-y-3">
                    <UpcomingProjectItem
                        icon={<BeakerIcon className="w-6 h-6 text-amber-400" />}
                        title="Open Source AlphaEvolve"
                        description="An open-source implementation of a powerful evolutionary algorithm for complex problem-solving and optimization tasks."
                    />
                    <UpcomingProjectItem
                        icon={<FlowchartIcon className="w-6 h-6 text-amber-400" />}
                        title="AI Diagram Generator"
                        description="A smart tool to automatically generate flowcharts, system architecture diagrams, and more from simple text descriptions."
                    />
                    <UpcomingProjectItem
                        icon={<BeakerIcon className="w-6 h-6 text-amber-400" />}
                        title="AI Research Paper Generator"
                        description="An assistant for academics and researchers to help structure, write, and format research papers more efficiently."
                    />
                </div>
            </div>
        </div>
    );

    const ResearchSection = () => (
        <div className="space-y-6 text-white/90">
            <h3 className="font-bold text-lg text-amber-300 mb-4 flex items-center gap-2">
                <AcademicCapIcon className="w-6 h-6" />
                <span>Research</span>
            </h3>
    
            <div className="bg-white/5 p-6 rounded-xl border border-white/10 space-y-4">
                <h4 className="font-bold text-xl text-white">Incremental Context Distillation: A Tiered Memory Architecture for Efficient, Long-Context Conversational AI</h4>
                
                <div>
                    <p className="text-sm font-semibold text-white/80 mb-1">Authors</p>
                    <p className="text-sm text-white/70">Adhiraj Jagtap; Parth Takate; Vaibhav Shelke; Indra Kale; Dr. Jitendra Musale</p>
                </div>
    
                <div>
                    <p className="text-sm font-semibold text-white/80 mb-2">Abstract</p>
                    <blockquote className="border-l-2 border-amber-400/50 pl-4 text-sm text-white/80 italic">
                        This paper introduces Incremental Context Distillation, a novel tiered memory architecture for Large Language Models (LLMs). The system employs a Short-Term Memory (STM) for recent context and a Long-Term Memory (LTM) built from distilled summaries of the STM. This approach enables long, coherent conversations while significantly reducing token usage and API costs compared to full-context methods. We demonstrate the effectiveness and efficiency of this technique through an interactive demo, presenting a practical solution for managing extended dialogues with conversational AI.
                    </blockquote>
                </div>
    
                <div className="flex justify-end pt-4">
                    <a href="https://drive.google.com/file/d/1Nzib6N8NHDKz1RJj9i2bXBiLuxIpfxuC/view?usp=sharing" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-sm font-semibold transition-colors">
                        <span>View Preprint</span>
                        <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                    </a>
                </div>
            </div>
    
            <div className="bg-white/5 p-6 rounded-xl border border-white/10 space-y-4">
                <h4 className="font-bold text-xl text-white">Image Caption Generator with CLIP Interrogator</h4>
                
                <div>
                    <p className="text-sm font-semibold text-white/80 mb-1">Authors</p>
                    <p className="text-sm text-white/70">Adhiraj Jagtap; Jitendra Musale; Sambhaji Nawale; Parth Takate; Indra Kale; Saurabh Waghmare</p>
                </div>
    
                <div>
                    <p className="text-sm font-semibold text-white/80 mb-2">Abstract</p>
                    <blockquote className="border-l-2 border-amber-400/50 pl-4 text-sm text-white/80 italic">
                        This research paper presents a cutting-edge system for creating image captions. It combines the strengths of the COCO (Common Objects in Context) model with the CLIP (Contrastive Language-Image Pre-training) Interrogator. Our method allows us to generate both short social media captions and in-depth descriptive captions for a broad range of images. By bringing together COCO's skill in spotting objects and CLIP's deeper understanding, the system produces captions that fit the context. We then use a Natural Language Processing (NLP) technique to polish these captions making sure they're easy to read and make sense. This two-pronged approach to caption creation makes content more accessible and boosts the impact of social media posts. As a result, the system can adapt to many different uses, from creating content to improving digital accessibility. This groundbreaking method creates fresh opportunities to interact between humans and AI when it comes to understanding and describing visual content. It sets the stage for image captioning systems that are more natural and aware of context down the road.
                    </blockquote>
                </div>
    
                <div className="pt-4 border-t border-white/10">
                    <p className="text-sm font-semibold text-white/80 mb-3 flex items-center gap-2">
                        <DocumentTextIcon className="w-5 h-5 text-amber-300" />
                        Publication Details
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-white/70 font-mono">
                        <div><strong className="text-white/90">Published in:</strong> 2025 IEEE International Conference on Interdisciplinary Approaches in Technology and Management for Social Innovation (IATMSI)</div>
                        <div><strong className="text-white/90">Conference Date:</strong> 06-08 March 2025</div>
                        <div><strong className="text-white/90">Publisher:</strong> IEEE</div>
                        <div><strong className="text-white/90">Location:</strong> ABV-IIITM, Gwalior, India</div>
                        <div><strong className="text-white/90">Date Added to Xplore:</strong> 09 May 2025</div>
                        <div><strong className="text-white/90">Electronic ISBN:</strong> 979-8-3315-2169-1</div>
                        <div><strong className="text-white/90">Print on Demand ISBN:</strong> 979-8-3315-2170-7</div>
                    </div>
                </div>
    
                <div className="flex justify-end pt-4">
                    <a href="https://ieeexplore.ieee.org/document/10985030" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-sm font-semibold transition-colors">
                        <span>View on IEEE Xplore</span>
                        <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                    </a>
                </div>
            </div>
        </div>
    );

    const FeedbackSection = () => (
        <div className="space-y-6 text-white/90 text-center flex flex-col items-center justify-center h-full">
            <div className="bg-white/5 p-8 rounded-2xl border border-white/10 max-w-md">
                <ChatBubbleIcon className="w-12 h-12 text-indigo-300 mx-auto mb-4" />
                <h3 className="font-bold text-xl text-indigo-300 mb-2">Share Your Feedback</h3>
                <p className="mb-6 text-white/80">
                    Your thoughts and suggestions are invaluable in helping us improve this demonstration. Please take a moment to share your feedback through our Google Form.
                </p>
                <a
                    href="https://forms.gle/EkfA27DjnjqDRbQk6"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white text-lg font-semibold transition-all active:scale-95 shadow-lg hover:shadow-indigo-500/50"
                >
                    <span>Open Feedback Form</span>
                    <ArrowTopRightOnSquareIcon className="w-5 h-5" />
                </a>
            </div>
        </div>
    );


    const titleMap = {
        about: 'About This Demo',
        roadmap: 'Project Roadmap',
        developers: 'Project Team',
        projects: 'Our Projects',
        research: 'Research Work',
        feedback: 'Feedback'
    };

    return (
        <div 
            className="fixed inset-0 z-40 animate-fade-in"
            aria-labelledby="modal-title"
            role="dialog"
            aria-modal="true"
        >
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-md"
                onClick={onClose}
                aria-hidden="true"
            />
            <div className="relative z-50 flex items-center justify-center min-h-screen p-6">
                <div
                    className="w-full max-w-3xl h-[80vh] flex flex-col rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl text-white"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 flex-shrink-0">
                        <h2 id="modal-title" className="font-semibold text-xl bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-cyan-400">
                           {titleMap[activeTab]}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            aria-label="Close modal"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="px-6 py-3 border-b border-white/10 flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setActiveTab('about')}
                            className={getTabPillStyle(activeTab === 'about')}
                        >
                            About
                        </button>
                         <button
                            onClick={() => setActiveTab('roadmap')}
                            className={getTabPillStyle(activeTab === 'roadmap')}
                        >
                            Roadmap
                        </button>
                        <button
                            onClick={() => setActiveTab('developers')}
                            className={getTabPillStyle(activeTab === 'developers')}
                        >
                            Developers
                        </button>
                        <button
                            onClick={() => setActiveTab('projects')}
                            className={getTabPillStyle(activeTab === 'projects')}
                        >
                            Our Projects
                        </button>
                         <button
                            onClick={() => setActiveTab('research')}
                            className={getTabPillStyle(activeTab === 'research')}
                        >
                            Research
                        </button>
                         <button
                            onClick={() => setActiveTab('feedback')}
                            className={getTabPillStyle(activeTab === 'feedback')}
                        >
                            Feedback
                        </button>
                    </div>


                    <div className="p-6 flex-grow overflow-y-auto custom-scrollbar">
                        {activeTab === 'about' && <AboutSection />}
                        {activeTab === 'developers' && <DevelopersSection />}
                        {activeTab === 'roadmap' && <RoadmapSection />}
                        {activeTab === 'projects' && <ProjectsSection />}
                        {activeTab === 'research' && <ResearchSection />}
                        {activeTab === 'feedback' && <FeedbackSection />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InfoModal;