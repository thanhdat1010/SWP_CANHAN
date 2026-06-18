import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

function MainLayout() {
    return (
        <div style={{ display: 'flex' }}>
            {/* Thanh menu cố định bên trái */}
            <Sidebar />

            {/* Phần nội dung thay đổi bên phải */}
            <div style={{ marginLeft: '250px', width: 'calc(100% - 250px)', padding: '20px', backgroundColor: '#121212', minHeight: '100vh', color: '#fff' }}>
                <Outlet /> {/* Đây là nơi nội dung của từng chức năng sẽ hiện ra */}
            </div>
        </div>
    );
}

export default MainLayout;