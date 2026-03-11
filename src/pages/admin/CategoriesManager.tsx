import { useState, useEffect } from 'react';

type Category = {
    _id: string;
    name: string;
    description?: string;
    [key: string]: any;
};

type CategoryForm = {
    name: string;
    description?: string;
};

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus, Edit, Trash2, FolderOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const CategoriesManager = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editCategory, setEditCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState<CategoryForm>({ name: '', description: '' });
    const { toast } = useToast();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const apiUrl = import.meta.env.VITE_API_URL;
                const token = localStorage.getItem('adminAuthToken');
                const headers: Record<string, string> = {
                    'Content-Type': 'application/json'
                };
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                const response = await fetch(`${apiUrl}/admin/categories`, {
                    headers
                });

                if (!response.ok) throw new Error('Failed to fetch categories');
                const data = await response.json();

                const categoriesArray = data.data && Array.isArray(data.data) ? data.data : [];
                setCategories(categoriesArray);
            } catch (error) {
                console.error('Error:', error);
                toast({ title: 'Error', description: 'Failed to load categories', variant: 'destructive' });
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, [toast]);

    const handleAddCategory = async (newCategory: CategoryForm) => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const token = localStorage.getItem('adminAuthToken');
            const response = await fetch(`${apiUrl}/admin/categories`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token && { 'Authorization': `Bearer ${token}` })
                },
                body: JSON.stringify(newCategory)
            });
            if (!response.ok) throw new Error('Failed to add category');
            const data = await response.json();

            if (data.success && data.category) {
                setCategories(prev => [...prev, data.category]);
                toast({ title: 'Category Added', description: 'Category successfully created.' });
                setShowAddModal(false);
                setFormData({ name: '', description: '' });
            } else {
                throw new Error(data.message || 'Failed to add category');
            }
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to add category', variant: 'destructive' });
        }
    };

    const handleEditCategory = async (categoryId: string, updates: CategoryForm) => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const token = localStorage.getItem('adminAuthToken');
            const response = await fetch(`${apiUrl}/admin/categories/${categoryId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token && { 'Authorization': `Bearer ${token}` })
                },
                body: JSON.stringify(updates)
            });
            if (!response.ok) throw new Error('Failed to update category');
            const data = await response.json();

            if (data.success && data.category) {
                setCategories(prev => prev.map(c => c._id === categoryId ? data.category : c));
                toast({ title: 'Category Updated', description: 'Category successfully updated.' });
                setShowEditModal(false);
                setEditCategory(null);
                setFormData({ name: '', description: '' });
            } else {
                throw new Error(data.message || 'Failed to update category');
            }
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to update category', variant: 'destructive' });
        }
    };

    const handleDeleteCategory = async (categoryId: string) => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const token = localStorage.getItem('adminAuthToken');
            const response = await fetch(`${apiUrl}/admin/categories/${categoryId}`, {
                method: 'DELETE',
                headers: token ? {
                    'Authorization': `Bearer ${token}`
                } : {}
            });
            if (!response.ok) throw new Error('Failed to delete category');
            const data = await response.json();

            if (data.success) {
                setCategories(prev => prev.filter(c => c._id !== categoryId));
                toast({ title: 'Category Deleted', description: 'Category successfully deleted.', variant: 'destructive' });
            } else {
                throw new Error(data.message || 'Failed to delete category');
            }
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to delete category', variant: 'destructive' });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="mt-4 text-medical-body">Loading categories...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-[1600px] mx-auto space-y-6">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 p-8 text-white shadow-2xl">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
                <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                    <div>
                        <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
                            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                                <FolderOpen className="h-8 w-8" />
                            </div>
                            Categories Management
                        </h1>
                        <p className="text-purple-100 text-lg">
                            Organize and manage your product categories with digital precision
                        </p>
                    </div>
                    <Button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-white text-purple-600 hover:bg-purple-50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    >
                        <Plus className="h-4 w-4" />
                        Add Category
                    </Button>
                </div>
            </div>

            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100/50 border-b border-gray-200/50">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-bold text-gray-800">Categories List</CardTitle>
                            <CardDescription className="text-gray-600 mt-1">
                                {categories.length} categories total
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                            Live Categories
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-gray-50/80">
                                <TableRow className="border-b border-gray-200/50 hover:bg-gray-50/50">
                                    <TableHead className="font-semibold text-gray-700">Name</TableHead>
                                    <TableHead className="font-semibold text-gray-700">Description</TableHead>
                                    <TableHead className="font-semibold text-gray-700">Products</TableHead>
                                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                                    <TableHead className="text-right font-semibold text-gray-700">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {categories.map(category => (
                                    <TableRow
                                        key={category._id}
                                        className="border-b border-gray-100 hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 transition-all duration-300 group"
                                    >
                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors duration-300">
                                                    <FolderOpen className="h-4 w-4 text-purple-600" />
                                                </div>
                                                <span className="font-semibold text-gray-900 group-hover:text-purple-700 transition-colors duration-300">{category.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4">
                                            <span className="text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                                                {category.description || 'No description'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-gray-900">{category.productCount || 0}</span>
                                                <span className="text-sm text-gray-500">products</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${category.isActive
                                                ? 'bg-green-100 text-green-800 border border-green-200'
                                                : 'bg-red-100 text-red-800 border border-red-200'
                                                }`}>
                                                {category.status || (category.isActive ? 'Active' : 'Inactive')}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right py-4">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        setEditCategory(category);
                                                        setFormData({ name: category.name, description: category.description });
                                                        setShowEditModal(true);
                                                    }}
                                                    className="h-9 w-9 p-0 hover:bg-purple-100 hover:text-purple-700 transition-all duration-300"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDeleteCategory(category._id)}
                                                    className="h-9 w-9 p-0 hover:bg-red-100 hover:text-red-700 transition-all duration-300"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
                <DialogContent
                    className="bg-gradient-to-br from-white via-purple-50/30 to-pink-50/30 border-0 shadow-2xl backdrop-blur-xl max-w-md"
                    onEscapeKeyDown={(e) => e.preventDefault()}
                    onPointerDownOutside={(e) => e.preventDefault()}
                >
                    <DialogHeader className="pb-4 border-b border-gray-200/50">
                        <DialogTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
                            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-lg">
                                <Plus className="w-5 h-5 text-white" />
                            </div>
                            Add New Category
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={e => {
                            e.preventDefault();
                            handleAddCategory(formData);
                        }}
                        className="space-y-6"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="category-name" className="text-sm font-semibold text-gray-700">Category Name *</Label>
                            <Input
                                id="category-name"
                                name="categoryName"
                                type="text"
                                placeholder="e.g., Medical Equipment"
                                value={formData.name}
                                onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                                required
                                className="h-11 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-300"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category-description" className="text-sm font-semibold text-gray-700">Description</Label>
                            <Textarea
                                id="category-description"
                                name="categoryDescription"
                                placeholder="Enter category description..."
                                value={formData.description}
                                onChange={e => setFormData(f => ({ ...f, description: e.target.value }))}
                                rows={3}
                                className="border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-300 resize-none"
                            />
                        </div>
                        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200/50">
                            <DialogClose asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-11 px-6 border-2 border-gray-200 hover:border-gray-300 transition-all duration-300"
                                >
                                    Cancel
                                </Button>
                            </DialogClose>
                            <Button
                                type="submit"
                                className="h-11 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Category
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
                <DialogContent
                    className="bg-gradient-to-br from-white via-amber-50/30 to-orange-50/30 border-0 shadow-2xl backdrop-blur-xl max-w-md"
                    onEscapeKeyDown={(e) => e.preventDefault()}
                    onPointerDownOutside={(e) => e.preventDefault()}
                >
                    <DialogHeader className="pb-4 border-b border-gray-200/50">
                        <DialogTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
                            <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center shadow-lg">
                                <Edit className="w-5 h-5 text-white" />
                            </div>
                            Edit Category
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={e => {
                            e.preventDefault();
                            if (editCategory) handleEditCategory(editCategory._id, formData);
                        }}
                        className="space-y-6"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="edit-category-name" className="text-sm font-semibold text-gray-700">Category Name *</Label>
                            <Input
                                id="edit-category-name"
                                name="editCategoryName"
                                type="text"
                                placeholder="e.g., Medical Equipment"
                                value={formData.name}
                                onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                                required
                                className="h-11 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 transition-all duration-300"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-category-description" className="text-sm font-semibold text-gray-700">Description</Label>
                            <Textarea
                                id="edit-category-description"
                                name="editCategoryDescription"
                                placeholder="Enter category description..."
                                value={formData.description}
                                onChange={e => setFormData(f => ({ ...f, description: e.target.value }))}
                                rows={3}
                                className="border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 transition-all duration-300 resize-none"
                            />
                        </div>
                        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200/50">
                            <DialogClose asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-11 px-6 border-2 border-gray-200 hover:border-gray-300 transition-all duration-300"
                                >
                                    Cancel
                                </Button>
                            </DialogClose>
                            <Button
                                type="submit"
                                className="h-11 px-6 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                            >
                                <Edit className="h-4 w-4 mr-2" />
                                Save Changes
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default CategoriesManager;
