'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { clean } from '@/lib/limits';
import { captchaToken } from '@/lib/captcha';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.').max(200),
  whatsapp: z.string().regex(/^\+?[0-9 ()-]{10,20}$/, 'Use numbers only, 10 to 20 characters.'),
  message: z.string().min(10, 'Message must be at least 10 characters.').max(5000),
  honeypot: z.string().optional(), // for spam protection
});

export function ContactForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      whatsapp: '',
      message: '',
      honeypot: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
        // Bots fill in the hidden field; let them think it worked.
        if (!values.honeypot) {
            const { name, whatsapp, message } = values;
            const captcha = await captchaToken();
            const { error } = await supabase().rpc('send_contact_message', { name, whatsapp, message, captcha });
            if (error) throw new Error('Failed to send message. Please try again later.');
        }
        toast({
            title: 'Message Sent!',
            description: 'Thanks for reaching out. We will get back to you shortly.',
            className: 'bg-accent text-accent-foreground',
        });
        
        // Ask if they want to also send via WhatsApp for faster response
        const confirmWhatsApp = window.confirm("Message recorded! Would you also like to open this message in WhatsApp for a faster response?");
        if (confirmWhatsApp) {
            const whatsappUrl = `https://wa.me/923236021204?text=${encodeURIComponent(`Hello, my name is ${values.name}. ${values.message}`)}`;
            window.open(whatsappUrl, '_blank');
        }
        
        form.reset();
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Uh oh! Something went wrong.',
            description: error.message || 'There was a problem with your request.',
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Your Name" maxLength={50} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="whatsapp"
          render={({ field }) => (
            <FormItem>
              <FormLabel>WhatsApp Number</FormLabel>
              <FormControl>
                <Input placeholder="Your WhatsApp Number" type="tel" maxLength={20} {...field} onChange={(e) => field.onChange(clean('employeePhone', e.target.value))} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message</FormLabel>
              <FormControl>
                <Textarea placeholder="Your message..." maxLength={2000} {...field} rows={5} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
            control={form.control}
            name="honeypot"
            render={({ field }) => (
                <FormItem className="hidden">
                <FormControl>
                    <Input {...field} />
                </FormControl>
                </FormItem>
            )}
        />
        <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Send Message
        </Button>
      </form>
    </Form>
  );
}
