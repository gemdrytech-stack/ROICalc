import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import watermarkImage from "../assets/watermark.jpeg";

function waitForImage(image) {
    if (image.complete && image.naturalWidth > 0) {
        return Promise.resolve();
    }

    return new Promise((resolve) => {
        image.onload = resolve;
        image.onerror = resolve;
    });
}

async function waitForAllImages(container) {
    const images = Array.from(container.querySelectorAll("img"));

    await Promise.all(images.map(waitForImage));
}

export async function generateCustomPDF(clientName = "Client") {
    const report = document.getElementById("pdf-report");

    if (!report) {
        throw new Error("PDF report container was not found.");
    }

    await document.fonts.ready;
    await waitForAllImages(report);

    const pages = Array.from(
        report.querySelectorAll(":scope > .pdf-page")
    );

    if (!pages.length) {
        throw new Error("No PDF pages were found.");
    }

    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
    });

    const pageWidth = 210;
    const pageHeight = 297;

    for (let index = 0; index < pages.length; index += 1) {
        const pageElement = pages[index];

        if (index > 0) {
            pdf.addPage("a4", "portrait");
        }

        const canvas = await html2canvas(pageElement, {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            backgroundColor: "#ffffff",
            logging: false,
            imageTimeout: 15000,
            width: pageElement.scrollWidth,
            height: pageElement.scrollHeight,
            windowWidth: pageElement.scrollWidth,
            windowHeight: pageElement.scrollHeight,
            scrollX: 0,
            scrollY: 0,
        });

        const pageImage = canvas.toDataURL("image/jpeg", 0.95);

        // Main coloured page
        pdf.addImage(
            pageImage,
            "JPEG",
            0,
            0,
            pageWidth,
            pageHeight,
            undefined,
            "FAST"
        );

        // Watermark overlay
        if (index !== 1) {
            pdf.saveGraphicsState();

            pdf.setGState(
                new pdf.GState({
                    opacity: 0.2,
                })
            );

            pdf.addImage(
                watermarkImage,
                "PNG",
                32,
                65,
                146,
                166,
                undefined,
                "FAST"
            );

            pdf.restoreGraphicsState();

        }
        // Clickable website
        pdf.link(75, 287, 60, 6, {
            url: "https://gemdrytech.com/",
        });

        // Page number
        pdf.setFontSize(7);
        pdf.setTextColor(255, 255, 255);

        pdf.text(
            `Page ${index + 1} of ${pages.length}`,
            199,
            291,
            {
                align: "right",
            }
        );
    }

    const safeClientName =
        clientName
            ?.trim()
            .replace(/[^a-zA-Z0-9-_ ]/g, "")
            .replace(/\s+/g, "_") || "Client";

    pdf.save(`GEM_Drytech_ROI_Report_${safeClientName}.pdf`);
}