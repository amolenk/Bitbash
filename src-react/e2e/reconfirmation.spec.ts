import { test, expect } from "@playwright/test";

import { admittoStub } from "./support/admittoStub";

const REGISTRATION_ID = "0785ade4-89c8-4a71-ac0f-222b1ca1eb95";
const RECONFIRM_URL = `/tickets/reconfirm/${REGISTRATION_ID}`;

test.describe("attendance reconfirmation", () => {
    test.beforeEach(async () => {
        await admittoStub.reset();
    });

    // Given an attendee's reconfirmation link
    // When a browser or link scanner loads and reloads the page
    // Then no attendance changes or ticket resends occur
    test("loading and refreshing the link are read-only", async ({ page, request }) => {
        await request.get(RECONFIRM_URL);
        expect(await admittoStub.getTicketActions()).toEqual([]);

        await page.goto(RECONFIRM_URL);
        await expect(page.getByRole("button", { name: "Confirm attendance" })).toBeVisible();
        await page.reload();
        await expect(page.getByRole("button", { name: "Confirm attendance" })).toBeVisible();
        expect(await admittoStub.getTicketActions()).toEqual([]);
    });

    // Given an attendee who has opened their reconfirmation page
    // When they explicitly confirm attendance and then refresh
    // Then only one reconfirmation request occurs and no ticket email is resent
    test("explicit confirmation reconfirms without resending tickets", async ({ page }) => {
        await page.goto(RECONFIRM_URL);
        await page.getByRole("button", { name: "Confirm attendance" }).click();

        await expect(page.getByRole("heading", { name: "Your attendance is confirmed." })).toBeVisible();
        await expect(page.getByRole("button", { name: "Confirm attendance" })).not.toBeVisible();
        expect(await admittoStub.getTicketActions()).toEqual([
            { registrationId: REGISTRATION_ID, action: "reconfirm" },
        ]);

        await page.reload();
        await expect(page.getByRole("button", { name: "Confirm attendance" })).toBeVisible();
        expect(await admittoStub.getTicketActions()).toHaveLength(1);
    });

    // Given a reconfirmation request rejected by Admitto
    // When the attendee confirms and explicitly retries after the error
    // Then the error is shown and the retry only reconfirms attendance
    test("failed confirmation shows an error and allows an explicit retry", async ({ page }) => {
        await admittoStub.setReconfirmResponse({
            mode: "error", status: 409, detail: "This registration cannot be reconfirmed.",
        });
        await page.goto(RECONFIRM_URL);
        await page.getByRole("button", { name: "Confirm attendance" }).click();

        await expect(page.getByRole("alert").filter({ hasText: "This registration cannot be reconfirmed." })).toBeVisible();
        await expect(page.getByRole("heading", { name: "Your attendance is confirmed." })).not.toBeVisible();
        await expect(page.getByRole("button", { name: "Confirm attendance" })).toBeEnabled();

        await admittoStub.setReconfirmResponse({ mode: "success" });
        await page.getByRole("button", { name: "Confirm attendance" }).click();
        await expect(page.getByRole("heading", { name: "Your attendance is confirmed." })).toBeVisible();
        expect(await admittoStub.getTicketActions()).toEqual([
            { registrationId: REGISTRATION_ID, action: "reconfirm" },
            { registrationId: REGISTRATION_ID, action: "reconfirm" },
        ]);
    });

    // Given the separate ticket-email resend endpoint
    // When a ticket resend is explicitly requested
    // Then it still requests a ticket email without reconfirming attendance
    test("ticket resend remains a separate operation", async ({ request }) => {
        const response = await request.post(`/api/tickets/registration/${REGISTRATION_ID}/ticket-email/resend`);
        expect(response.status()).toBe(204);
        expect(await admittoStub.getTicketActions()).toEqual([
            { registrationId: REGISTRATION_ID, action: "ticket-email/resend" },
        ]);
    });
});
