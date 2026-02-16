import { HTMLAttributes } from 'react';

export default function AppLogoIcon(props: HTMLAttributes<HTMLImageElement>) {
    return (
        <img src="/images/Estrella.png" alt="logo" {...props} width={300} height={300} />
    );
}