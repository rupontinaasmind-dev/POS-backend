const Contact = require("../models/Contact");
const { validateEmail, validatePhone } = require("../utils/validation");
const sendEmail = require("../utils/sendEmail");

const submitContact = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, country, message } = req.body;

        if (!validateEmail(email)) {
            return res.status(400).json({ success: false, message: "Invalid email format." });
        }

        if (!validatePhone(phone, country)) {
            return res.status(400).json({ success: false, message: "Invalid phone number for the selected country." });
        }

        const contact = await Contact.create({ firstName, lastName, email, phone, country, message });

        const htmlContent = `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>We've Received Your Message!</h2>
                <p>Hi ${firstName},</p>
                <p>Thank you for getting in touch with us. We have received your message and our team will get back to you as soon as possible.</p>
                <br/>
                <p><strong>Your Message:</strong></p>
                <blockquote style="border-left: 4px solid #E8FAAA; padding-left: 15px; font-style: italic; background-color: #f9f9f9; padding: 10px;">
                    ${message}
                </blockquote>
                <br/>
                <p>Best regards,</p>
                <p><strong>The Smart POS Team</strong></p>
            </div>
        `;

        // Send email to the user (await to ensure it sends in serverless environments)
        await sendEmail({
            email: email,
            subject: "Thank you for contacting Smart POS",
            html: htmlContent
        });

        // Send notification email to the admin
        const adminHtmlContent = `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>New Contact Message Received</h2>
                <p><strong>Name:</strong> ${firstName} ${lastName}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Country:</strong> ${country}</p>
                <br/>
                <p><strong>Message:</strong></p>
                <blockquote style="border-left: 4px solid #143d25; padding-left: 15px; font-style: italic; background-color: #f3f1e8; padding: 10px;">
                    ${message}
                </blockquote>
            </div>
        `;

        await sendEmail({
            email: process.env.RECEIVER_EMAIL || process.env.EMAIL_USER,
            subject: `New Contact Request from ${firstName} ${lastName}`,
            html: adminHtmlContent
        });

        res.status(201).json({
            success: true,
            data: contact,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getContacts = async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: contacts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteContact = async (req, res) => {
    try {
        const contact = await Contact.findByIdAndDelete(req.params.id);
        if (!contact) {
            return res.status(404).json({ success: false, message: 'Contact not found' });
        }
        res.status(200).json({ success: true, message: 'Contact deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    submitContact,
    getContacts,
    deleteContact,
};