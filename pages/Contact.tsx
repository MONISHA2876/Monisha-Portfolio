import ContactModel from '@/component/ContactModel';

const field =
    'mt-1.5 mb-4 w-full rounded-md border-0 bg-gray-800 p-3 text-base text-white placeholder:text-xs focus:outline-none focus:ring-1 focus:ring-white/40 sm:p-2 sm:text-sm';

export default function Contact() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-black px-4 py-16 text-white sm:px-6 md:py-20">
            <div className="flex w-full max-w-5xl flex-col items-stretch justify-center gap-8 lg:flex-row lg:gap-10">
                <div id="Contact_Info" className="flex w-full flex-col justify-between lg:max-w-md">
                    <h3 className="text-sm font-extralight">Your name</h3>
                    <input type="text" className={field} placeholder="What's your good name ?" />
                    <h3 className="text-sm font-extralight">Your email</h3>
                    <input type="email" className={field} placeholder="What's your Email address ?" />
                    <h3 className="text-sm font-extralight">Your message</h3>
                    <textarea className={`${field} h-32 resize-none`} placeholder="What do you want to say ?" />
                    <button className="w-full cursor-pointer rounded-md bg-white px-4 py-3 text-black transition-opacity hover:opacity-80 sm:py-2">
                        Send Message →
                    </button>
                </div>
                <div id="3D_Model" className="w-full lg:max-w-md">
                    <figure className="h-[55vh] w-full sm:h-[60vh] lg:h-[70vh]">
                        <ContactModel />
                    </figure>
                </div>
            </div>
        </div>
    );
}