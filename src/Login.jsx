import { useState } from "react";
// Regla 3: Uso estricto de los componentes oficiales como en tu ejemplo
import { Button, Card, Form, Label, Link, TextField, InputGroup, FieldError } from '@heroui/react';
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

export default function Login() {
    const [isVisible, setIsVisible] = useState(false);
    const toggleVisibility = () => setIsVisible(!isVisible);

    const onSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData);
        console.log("Datos validados:", data);
    };

    return (
        // Regla 1: Cero estilos en línea
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-background p-4">
        
        <div className="text-center mb-8">
            <h1 className="text-5xl font-bold text-primary mb-2 tracking-tight">
            Descubre Durango
            </h1>
            <p className="text-gray-500 text-lg">Bienvenido de nuevo</p>
        </div>

        {/* Regla 2: El Card sin bordes extraños, solo fondo y sombra */}
        <Card className="w-full max-w-md bg-white dark:bg-surface border-none shadow-md rounded-3xl overflow-hidden">
            
            <Form onSubmit={onSubmit} className="w-full">
            {/* CONTENIDO (Inputs) */}
            <div className="flex flex-col gap-6 px-8 pt-8 w-full">
                
                {/* CORREO */}
                <TextField 
                name="email" 
                type="email" 
                className="flex flex-col gap-1.5 w-full"
                isRequired
                validate={(value) => {
                    if (!value) return "El correo es obligatorio";
                    if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) {
                    return "Ingresa un correo electrónico válido";
                    }
                    return null;
                }}
                >
                <Label className="text-xs font-bold uppercase tracking-widest text-foreground">
                    Correo Electrónico
                </Label>
                {/* Variante "secondary" quita el borde negro y usa el fondo suave */}
                <InputGroup className="h-12 flex items-center overflow-hidden w-full" variant="secondary">
                    <InputGroup.Prefix>
                    <Mail className="size-5 text-gray-400 ml-3 mr-1" />
                    </InputGroup.Prefix>
                    <InputGroup.Input placeholder="tu@email.com" className="w-full" />
                </InputGroup>
                {/* El error se pinta usando la variable --danger (rojo) de tu CSS */}
                <FieldError className="text-danger text-xs font-semibold" />
                </TextField>

                {/* CONTRASEÑA */}
                <TextField 
                name="password" 
                type="password" 
                className="flex flex-col gap-1.5 w-full"
                isRequired
                validate={(value) => {
                    if (!value) return "La contraseña es obligatoria";
                    if (value.length < 6) return "Debe tener al menos 6 caracteres";
                    return null;
                }}
                >
                <div className="flex justify-between items-center w-full">
                    <Label className="text-xs font-bold uppercase tracking-widest text-foreground">
                    Contraseña
                    </Label>
                    <Link href="#" color="primary" className="text-xs font-bold hover:opacity-80 transition-opacity">
                    ¿Olvidaste tu contraseña?
                    </Link>
                </div>

                <InputGroup className="h-12 flex items-center overflow-hidden w-full" variant="secondary">
                    <InputGroup.Prefix>
                    <Lock className="size-5 text-gray-400 ml-3 mr-1" />
                    </InputGroup.Prefix>
                    <InputGroup.Input
                    placeholder="••••••••"
                    type={isVisible ? 'text' : 'password'}
                    className="w-full"
                    />
                    <InputGroup.Suffix>
                    <button
                        className="focus:outline-none flex items-center justify-center hover:opacity-70 transition-opacity pr-3"
                        type="button"
                        onClick={toggleVisibility}
                        aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                        {isVisible ? (
                        <Eye className="size-5 text-gray-400" />
                        ) : (
                        <EyeOff className="size-5 text-gray-400" />
                        )}
                    </button>
                    </InputGroup.Suffix>
                </InputGroup>
                <FieldError className="text-danger text-xs font-semibold" />
                </TextField>

            </div>

            {/* FOOTER (Botón) */}
            <div className="px-8 pb-8 pt-8 w-full">
                {/* Se fuerza color="primary" y variant="solid" para que sea Azul visible */}
                <Button 
                type="submit" 
                variant="solid" 
                className="w-full h-12 font-bold text-white text-base rounded-xl shadow-md bg-blue-500"
                >
                Iniciar sesión
                </Button>

                <div className="mt-6 flex justify-center gap-2 text-gray-500 text-sm">
                ¿No tienes una cuenta?
                <Link href="#" color="primary" className="font-bold">
                    Regístrate
                </Link>
                </div>
            </div>
            </Form>
        </Card>

        </div>
    );
}