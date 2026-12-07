export const dynamic = "force-dynamic";

import MainLayout from "@/src/components/layout/MainLayout";
import Section from "@/src/components/layout/Section";
import ReconfirmForm from "@/src/components/tickets/ReconfirmForm";

export const metadata = {
    title: "Attendance Confirmation | Bitbash"
};

export default async function ReconfirmPage({ params }: { params: Promise<{ registrationId: string }> }) {

    const { registrationId } = await params;

    return (
        <MainLayout>
            <Section headerText="Attendance Confirmation" sectionBackground={2}>
                <div className="row justify-content-center mb-5">
                    <div className="col-lg-6">
                        <div className="card h-100 shadow-sm">
                            <div className="card-body text-center">
                                <ReconfirmForm registrationId={registrationId} />
                            </div>
                        </div>
                    </div>
                </div>
            </Section>
        </MainLayout>
    );
}
