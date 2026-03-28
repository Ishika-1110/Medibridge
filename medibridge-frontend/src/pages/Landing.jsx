import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
    return (
        <div className="flex-1 flex flex-col">
            <main className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
                <div className="max-w-4xl text-center space-y-8">
                    <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-6xl">
                        Verified B2B medical supply <span className="text-primary-600">for pharmacies and hospitals.</span>
                    </h1>
                    <p className="mt-4 text-xl text-gray-500 max-w-2xl mx-auto">
                        Connect with verified sellers and buyers and build a trusted medical supply network in minutes.
                    </p>
                    <div className="mt-10 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 justify-center">
                        <Link
                            to="/register?role=seller"
                            className="btn-primary px-8 py-3 text-lg font-semibold gradient-bg"
                        >
                            Get Started as Seller
                        </Link>
                        <Link
                            to="/register?role=buyer"
                            className="bg-white text-gray-800 border-2 border-primary-500 hover:bg-primary-50 px-8 py-3 rounded-md text-lg font-semibold transition"
                        >
                            Get Started as Buyer
                        </Link>
                    </div>
                </div>

                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xl">1</div>
                        <h3 className="text-xl font-bold text-gray-900">Verify Identity</h3>
                        <p className="text-gray-500">Only licensed pharmacies and registered NGOs can join our trusted network.</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xl">2</div>
                        <h3 className="text-xl font-bold text-gray-900">Get Approved</h3>
                        <p className="text-gray-500">Our admin team reviews every application to ensure compliance and trust.</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xl">3</div>
                        <h3 className="text-xl font-bold text-gray-900">Start Transacting</h3>
                        <p className="text-gray-500">Access our B2B marketplace and start procuring medical supplies safely.</p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Landing;
