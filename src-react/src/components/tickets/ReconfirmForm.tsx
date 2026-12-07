'use client'

import React, { useState } from "react";
import { reconfirm } from "@/src/api/admitto";
import SpinningButton from "../common/SpinningButton";

interface ReconfirmFormProps {
    registrationId: string;
}

export default function ReconfirmForm({ registrationId }: ReconfirmFormProps) {
    const [loading, setLoading] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading || confirmed) return;

        setLoading(true);
        setError("");
        try {
            await reconfirm(registrationId);
            setConfirmed(true);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Reconfirmation failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (confirmed) {
        return (
            <div role="status">
                <h2>Your attendance is confirmed.</h2>
                <p>Thank you! Your existing Bitbash ticket remains valid.</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Will you be joining us at Bitbash?</h2>
            <p>Please confirm that you still plan to attend.</p>
            {error && <div role="alert" className="text-danger my-2">{error}</div>}
            <SpinningButton loading={loading} className="mt-2">
                Confirm attendance
            </SpinningButton>
        </form>
    );
}
