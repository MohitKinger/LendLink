'use client';

import { QRCode } from "qrcode.react";

export default function QRCodeDisplay({ requestId }: {requestId: string }){
    const qrValue = JSON.stringify({ type: "lendlink-pickup", requestId });

    return(
        <div className="flex flex-col items-center space-y-4">
            <h2 className="text-lg font-semibold">Pickup QR Code</h2>
            <QRCode value={qrValue} size={200} />
        </div>
    );
}