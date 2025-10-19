'use client';

import { useEffect, useState } from 'react';
import Footer from '@/components/Layout/Footer';
import { useAuth } from '@/context/AuthContext';

const TABS = [
    'Users',
    'Candidatures',
    'Ads',
    'Companies',
    'Categories',
    'Education',
    'Experience',
    'Skills'
];

const API_ROOT = 'http://localhost:5001';

export default function AdminPanel() {
    const { user, isLoading } = useAuth();

    const [active, setActive] = useState(TABS[0]);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [formMode, setFormMode] = useState('create');
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (
            isLoading === false &&
            user &&
            user.is_admin
        ) {
            fetchList();
        }
    }, [active, user, isLoading]);

    function fetchList() {
        if (!user) {
            return;
        }

        setLoading(true);
        setError('');

        fetch(API_ROOT + endpointFor(active), { credentials: 'include' })
            .then(function (res) {
                if (res.ok === false) {
                    return res.json().then(function (b) {
                        throw new Error(b.error || b.details || 'Erreur serveur');
                    });
                }
                return res.json().catch(function () {
                    return [];
                });
            })
            .then(function (body) {
                var key = Object.keys(body)[0] || 'items';
                var list = body[key] || [];
                setItems(list);
            })
            .catch(function (e) {
                setError(e.message || 'Erreur');
                setItems([]);
            })
            .finally(function () {
                setLoading(false);
            });
    }

    function endpointFor(tab) {
        if (tab === 'Users') {
            return '/people';
        }
        if (tab === 'Candidatures') {
            return '/candidatures';
        }
        if (tab === 'Ads') {
            return '/ads';
        }
        if (tab === 'Companies') {
            return '/companies';
        }
        if (tab === 'Categories') {
            return '/categories';
        }
        if (tab === 'Education') {
            return '/education';
        }
        if (tab === 'Experience') {
            return '/experience';
        }
        if (tab === 'Skills') {
            return '/skills';
        }
        return '/ads';
    }

    function handleDelete(path, id) {
        var ok = confirm('Confirmer la suppression ?');
        if (ok === false) {
            return;
        }

        fetch(API_ROOT + path + '/' + id, {
            method: 'DELETE',
            credentials: 'include'
        })
            .then(function (res) {
                if (res.ok === false) {
                    return res.json().then(function (b) {
                        throw new Error(b.error || b.details || 'Erreur suppression');
                    });
                }
                return res.json().catch(function () {
                    return {};
                });
            })
            .then(function () {
                fetchList();
            })
            .catch(function (e) {
                setError(e.message || 'Erreur suppression');
            });
    }

    function openEdit(path, item) {
        setFormMode('edit');
        setFormData({
            path: path,
            id: item.id,
            values: cloneForForm(active, item)
        });
        setShowForm(true);
    }

    function openCreate() {
        setFormMode('create');
        setFormData({
            path: endpointFor(active),
            values: defaultValuesFor(active)
        });
        setShowForm(true);
    }

    function submitForm(e) {
        e.preventDefault();
        setError('');

        var url = API_ROOT + formData.path;
        var method = 'POST';

        if (formMode === 'edit') {
            url = url + '/' + formData.id;
            method = 'PATCH';
        }

        fetch(url, {
            method: method,
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData.values)
        })
            .then(function (res) {
                if (res.ok === false) {
                    return res.json().then(function (b) {
                        throw new Error(b.error || b.details || 'Erreur serveur');
                    });
                }
                return res.json().catch(function () {
                    return {};
                });
            })
            .then(function () {
                setShowForm(false);
                setFormData({});
                fetchList();
            })
            .catch(function (e) {
                setError(e.message || 'Erreur');
            });
    }

    return (
        <>
            <header className="bg-gradient-to-r from-[var(--tertiary)] to-[var(--secondary)] text-white py-8 px-6">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-3xl font-bold">Panel d'Administration</h1>
                    <p className="text-sm opacity-90">Interface pour administrer les données</p>
                </div>
            </header>

            <main className="max-w-6xl mx-auto p-6">
                <div className="bg-white rounded-lg shadow-md p-4">
                    <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                        {TABS.map(function (t) {
                            return (
                                <button
                                    key={t}
                                    onClick={function () {
                                        setActive(t);
                                    }}
                                    className={
                                        'px-4 py-2 rounded-md font-medium whitespace-nowrap ' +
                                        (active === t ? 'bg-[var(--secondary)] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
                                    }>
                                    {t}
                                </button>
                            );
                        })}
                    </div>

                    <div className="min-h-[300px]">
                        {isLoading ? (
                            <div>Chargement authentification...</div>
                        ) : user === null || user === undefined || user.is_admin !== true ? (
                            <div className="text-red-600">Accès refusé. Vous devez être administrateur.</div>
                        ) : (
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-semibold">{active}</h2>
                                    <div className="flex items-center gap-4">
                                        <div className="text-sm text-gray-600">{loading ? 'Chargement...' : (items.length + ' éléments')}</div>
                                        {active === 'Categories' && (
                                            <button
                                                onClick={openCreate}
                                                className="px-3 py-1 bg-green-600 text-white rounded">
                                                Créer catégorie
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {error && <div className="text-red-600 mb-2">{error}</div>}

                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-sm">
                                        <thead>
                                            <tr className="text-left border-b">{renderTableHeader(active)}</tr>
                                        </thead>
                                        <tbody>
                                            {loading === false && items && items.length > 0 ? (
                                                items.map(function (it) {
                                                    return (
                                                        <tr key={it.id} className="border-b hover:bg-gray-50">{renderRow(active, it, openEdit, handleDelete)}</tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan={10} className="py-6 text-center text-gray-500">{loading ? 'Chargement...' : 'Aucun élément'}</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />

            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white rounded-lg w-full max-w-2xl p-6">
                        <h3 className="text-xl font-semibold mb-4">{formMode === 'create' ? 'Créer' : 'Modifier'} {active.slice(0, -1)}</h3>
                        <form onSubmit={submitForm} className="space-y-4">
                            {renderFormFields(active, formData.values || {}, function (k, v) {
                                var copy = Object.assign({}, formData);
                                copy.values = Object.assign({}, copy.values || {});
                                copy.values[k] = v;
                                setFormData(copy);
                            })}

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={function () {
                                        setShowForm(false);
                                        setFormData({});
                                    }}
                                    className="px-4 py-2 bg-gray-200 rounded">
                                    Annuler
                                </button>
                                <button type="submit" className="px-4 py-2 bg-[var(--secondary)] text-white rounded">Enregistrer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

function renderTableHeader(tab) {
    if (tab === 'Users') {
        return (
            <>
                <th className="p-2">Nom</th>
                <th className="p-2">Email</th>
                <th className="p-2">Téléphone</th>
                <th className="p-2">Âge</th>
                <th className="p-2">Lieu</th>
                <th className="p-2">CV</th>
                <th className="p-2">Admin</th>
                <th className="p-2">Actions</th>
            </>
        );
    }

        if (tab === 'Candidatures') {
            return (
                <>
                    <th className="p-2">Candidat</th>
                    <th className="p-2">Email</th>
                    <th className="p-2">Annonce</th>
                    <th className="p-2">Date</th>
                    <th className="p-2">Message</th>
                    <th className="p-2">CV</th>
                    <th className="p-2">Actions</th>
                </>
            );
        }

        if (tab === 'Ads') {
            return (
                <>
                    <th className="p-2">Titre</th>
                    <th className="p-2">Entreprise</th>
                    <th className="p-2">Catégorie</th>
                    <th className="p-2">Lieu</th>
                    <th className="p-2">Contrat</th>
                    <th className="p-2">Salaire</th>
                    <th className="p-2">Durée</th>
                    <th className="p-2">Diplôme requis</th>
                    <th className="p-2">Actions</th>
                </>
            );
        }

        if (tab === 'Companies') {
            return (
                <>
                    <th className="p-2">Nom</th>
                    <th className="p-2">Email</th>
                    <th className="p-2">Site</th>
                    <th className="p-2">Taille</th>
                    <th className="p-2">Description</th>
                    <th className="p-2">Actions</th>
                </>
            );
        }

        if (tab === 'Categories') {
            return (
                <>
                    <th className="p-2">Nom</th>
                    <th className="p-2">Actions</th>
                </>
            );
        }

        if (tab === 'Education' || tab === 'Experience') {
            return (
                <>
                    <th className="p-2">Person</th>
                    <th className="p-2">Détail</th>
                    <th className="p-2">Type</th>
                    <th className="p-2">Date début</th>
                    <th className="p-2">Date fin</th>
                    <th className="p-2">Actions</th>
                </>
            );
        }

        if (tab === 'Skills') {
            return (
                <>
                    <th className="p-2">Person</th>
                    <th className="p-2">Skill</th>
                    <th className="p-2">Actions</th>
                </>
            );
        }

    return <th className="p-2">Item</th>;
}

function renderRow(tab, item, openEdit, handleDelete) {
    if (tab === 'Users') {
        return (
            <>
                <td className="p-2">{item.first_name} {item.last_name}</td>
                <td className="p-2">{item.email}</td>
                <td className="p-2">{item.phone}</td>
                <td className="p-2">{item.age || ''}</td>
                <td className="p-2">{item.location || ''}</td>
                <td className="p-2">{item.cv ? 'Oui' : 'Non'}</td>
                <td className="p-2">{item.is_admin ? 'Oui' : 'Non'}</td>
                <td className="p-2">
                    <div className="flex gap-2">
                        <button onClick={function () { patchToggleAdmin(item.id, openEdit); }} className="px-2 py-1 bg-yellow-500 text-white rounded">Basculer admin</button>
                        <button onClick={function () { openEdit('/people', item); }} className="px-2 py-1 bg-blue-600 text-white rounded">Modifier</button>
                        <button onClick={function () { handleDelete('/people', item.id); }} className="px-2 py-1 bg-red-600 text-white rounded">Supprimer</button>
                    </div>
                </td>
            </>
        );
    }

    if (tab === 'Categories') {
        return (
            <>
                <td className="p-2">{item.name}</td>
                <td className="p-2">
                    <div className="flex gap-2">
                        <button onClick={function () { openEdit('/categories', item); }} className="px-2 py-1 bg-blue-600 text-white rounded">Modifier</button>
                        <button onClick={function () { handleDelete('/categories', item.id); }} className="px-2 py-1 bg-red-600 text-white rounded">Supprimer</button>
                    </div>
                </td>
            </>
        );
    }

    if (tab === 'Ads') {
        return (
            <>
                <td className="p-2">{item.title}</td>
                <td className="p-2">{item.company || item.company_id}</td>
                <td className="p-2">{item.category || item.category_id}</td>
                <td className="p-2">{item.location}</td>
                <td className="p-2">{item.contract_type || ''}</td>
                <td className="p-2">{item.salary || ''}</td>
                <td className="p-2">{item.duration || ''}</td>
                <td className="p-2">{item.required_degree || ''}</td>
                <td className="p-2">
                    <div className="flex gap-2">
                        <button onClick={function () { openEdit('/ads', item); }} className="px-2 py-1 bg-blue-600 text-white rounded">Modifier</button>
                        <button onClick={function () { handleDelete('/ads', item.id); }} className="px-2 py-1 bg-red-600 text-white rounded">Supprimer</button>
                    </div>
                </td>
            </>
        );
    }

    if (tab === 'Companies') {
        return (
            <>
                <td className="p-2">{item.name}</td>
                <td className="p-2">{item.email}</td>
                <td className="p-2">{item.website_link}</td>
                <td className="p-2">{item.company_size}</td>
                <td className="p-2">{item.description || ''}</td>
                <td className="p-2">
                    <div className="flex gap-2">
                        <button onClick={function () { openEdit('/companies', item); }} className="px-2 py-1 bg-blue-600 text-white rounded">Modifier</button>
                        <button onClick={function () { handleDelete('/companies', item.id); }} className="px-2 py-1 bg-red-600 text-white rounded">Supprimer</button>
                    </div>
                </td>
            </>
        );
    }

    if (tab === 'Candidatures') {
        return (
            <>
                <td className="p-2">{item.first_name} {item.last_name}</td>
                <td className="p-2">{item.email}</td>
                <td className="p-2">{(item.ads && item.ads.title) ? item.ads.title : (item.ads_id || '')}</td>
                <td className="p-2">{item.date_applied || ''}</td>
                <td className="p-2">{item.message ? item.message.slice(0, 60) : ''}</td>
                <td className="p-2">{item.cv ? 'Oui' : 'Non'}</td>
                <td className="p-2">
                    <div className="flex gap-2">
                        <button onClick={function () { openEdit('/candidatures', item); }} className="px-2 py-1 bg-blue-600 text-white rounded">Modifier</button>
                        <button onClick={function () { handleDelete('/candidatures', item.id); }} className="px-2 py-1 bg-red-600 text-white rounded">Supprimer</button>
                    </div>
                </td>
            </>
        );
    }

    if (tab === 'Education' || tab === 'Experience') {
        return (
            <>
                <td className="p-2">{item.first_name || item.person_id}</td>
                <td className="p-2">{item.school || item.company || item.description}</td>
                <td className="p-2">{item.formation_type || item.contract_type || ''}</td>
                <td className="p-2">{item.start_date || ''}</td>
                <td className="p-2">{item.end_date || ''}</td>
                <td className="p-2">
                    <div className="flex gap-2">
                        <button onClick={function () { openEdit('/' + tab.toLowerCase(), item); }} className="px-2 py-1 bg-blue-600 text-white rounded">Modifier</button>
                        <button onClick={function () { handleDelete('/' + tab.toLowerCase(), item.id); }} className="px-2 py-1 bg-red-600 text-white rounded">Supprimer</button>
                    </div>
                </td>
            </>
        );
    }

    if (tab === 'Skills') {
        return (
            <>
                <td className="p-2">{item.person_id}</td>
                <td className="p-2">{item.name}</td>
                <td className="p-2">
                    <div className="flex gap-2">
                        <button onClick={function () { openEdit('/skills', item); }} className="px-2 py-1 bg-blue-600 text-white rounded">Modifier</button>
                        <button onClick={function () { handleDelete('/skills', item.id); }} className="px-2 py-1 bg-red-600 text-white rounded">Supprimer</button>
                    </div>
                </td>
            </>
        );
    }

    return <td className="p-2">{JSON.stringify(item)}</td>;
}

function cloneForForm(tab, item) {
    if (tab === 'Categories') {
        return { name: item.name };
    }
    if (tab === 'Ads') {
        return { title: item.title, company: item.company, category: item.category, location: item.location, description: item.description };
    }
    if (tab === 'Companies') {
        return { name: item.name, email: item.email, website_link: item.website_link, company_size: item.company_size };
    }
    if (tab === 'Candidatures') {
        return { message: item.message };
    }
    if (tab === 'Education' || tab === 'Experience') {
        return { school: item.school, company: item.company, description: item.description, start_date: item.start_date, end_date: item.end_date };
    }
    if (tab === 'Skills') {
        return { name: item.name };
    }
    return {};
}

function defaultValuesFor(tab) {
    if (tab === 'Categories') {
        return { name: '' };
    }
    if (tab === 'Ads') {
        return { title: '', company: '', category: '', location: '', description: '' };
    }
    if (tab === 'Companies') {
        return { name: '', email: '', website_link: '', company_size: '' };
    }
    if (tab === 'Candidatures') {
        return { message: '' };
    }
    if (tab === 'Education' || tab === 'Experience') {
        return { school: '', company: '', description: '', start_date: '', end_date: '' };
    }
    if (tab === 'Skills') {
        return { name: '' };
    }
    return {};
}

function renderFormFields(tab, values, onChange) {
    if (tab === 'Categories') {
        return (
            <div>
                <label className="block text-sm font-medium">Nom</label>
                <input
                    required
                    value={values.name || ''}
                    onChange={function (e) { onChange('name', e.target.value); }}
                    className="mt-1 block w-full border rounded px-3 py-2"
                />
            </div>
        );
    }

    if (tab === 'Ads') {
        return (
            <>
                <div>
                    <label className="block text-sm font-medium">Titre</label>
                    <input
                        required
                        value={values.title || ''}
                        onChange={function (e) { onChange('title', e.target.value); }}
                        className="mt-1 block w-full border rounded px-3 py-2"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium">Entreprise</label>
                    <input value={values.company || ''} onChange={function (e) { onChange('company', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Catégorie</label>
                    <input value={values.category || ''} onChange={function (e) { onChange('category', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Lieu</label>
                    <input value={values.location || ''} onChange={function (e) { onChange('location', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Description</label>
                    <textarea value={values.description || ''} onChange={function (e) { onChange('description', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
            </>
        );
    }

    if (tab === 'Companies') {
        return (
            <>
                <div>
                    <label className="block text-sm font-medium">Nom</label>
                    <input value={values.name || ''} onChange={function (e) { onChange('name', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Email</label>
                    <input value={values.email || ''} onChange={function (e) { onChange('email', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Site</label>
                    <input value={values.website_link || ''} onChange={function (e) { onChange('website_link', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Taille</label>
                    <input value={values.company_size || ''} onChange={function (e) { onChange('company_size', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
            </>
        );
    }

    if (tab === 'Candidatures') {
        return (
            <div>
                <label className="block text-sm font-medium">Message</label>
                <textarea value={values.message || ''} onChange={function (e) { onChange('message', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
            </div>
        );
    }

    if (tab === 'Education' || tab === 'Experience') {
        return (
            <>
                <div>
                    <label className="block text-sm font-medium">Détail</label>
                    <input value={values.description || ''} onChange={function (e) { onChange('description', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Date début</label>
                    <input value={values.start_date || ''} onChange={function (e) { onChange('start_date', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Date fin</label>
                    <input value={values.end_date || ''} onChange={function (e) { onChange('end_date', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
                </div>
            </>
        );
    }

    if (tab === 'Skills') {
        return (
            <div>
                <label className="block text-sm font-medium">Skill</label>
                <input value={values.name || ''} onChange={function (e) { onChange('name', e.target.value); }} className="mt-1 block w-full border rounded px-3 py-2" />
            </div>
        );
    }

    return null;
}

function patchToggleAdmin(id, openEdit) {
    fetch(API_ROOT + '/people/admin/' + id, {
        method: 'PATCH',
        credentials: 'include'
    })
        .then(function (res) {
            if (res.ok === false) {
                return res.json().then(function (b) { throw new Error(b.error || b.details || 'Erreur'); });
            }
            return res.json().catch(function () { return {}; });
        })
        .then(function () {
            
        })
        .catch(function (e) {
            alert('Erreur: ' + (e.message || 'Erreur'));
        });
}